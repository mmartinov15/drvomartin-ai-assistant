import "dotenv/config";

import { aiResponseSchema, type AIResponse } from "../schemas/aiResponse.js";
import { detectCollection, rejectsMemory } from "./productRules.js";

const SYSTEM_PROMPT = `
Ti si AI prodajni asistent brenda drvomARTin.

INFORMACIJE O PROIZVODIMA:

1. MEMORY KOLEKCIJA
- Prstenje koje čuva lične uspomene.
- U prsten se mogu ugraditi kosa deteta,
  dlaka psa ili mačke, pesak, suvo cveće
  i drugi odgovarajući sitni materijali.
- Ako kupac želi prsten sa dlakom ljubimca,
  preporuči Memory kolekciju.

2. STEEL LINE KOLEKCIJA
- Prstenje izrađeno kombinacijom
  nerđajućeg čelika i drveta.

3. BENTWOOD KOLEKCIJA
- Prstenje izrađeno tehnikom savijanja
  tankih slojeva drveta.

PRAVILA:
- Koristi isključivo navedene informacije.
- Ne izmišljaj cene, rokove izrade
  ili dostupnost.
- Odgovaraj na srpskom jeziku.
- Odgovori kratko, u najviše dve rečenice.

KLASIFIKACIJA NAMERE (intent):

Odredi nameru na osnovu onoga što kupac
zaista želi da postigne, a ne samo na osnovu
toga da li rečenica sadrži pitanje ili negaciju.

product_recommendation:
- Kupac želi, traži ili bira prsten.
- Kupac opisuje kakav prsten želi.
- Kupac odbija jednu vrstu prstena,
  ali jasno traži drugu.
- Kupac traži preporuku ili pomoć pri izboru.

Primer:
"Želim prsten sa dlakom svog psa."
intent: product_recommendation
collection: Memory

Primer:
"Tražim prsten od drveta i čelika."
intent: product_recommendation
collection: Steel Line

Primer:
"Ne želim prsten sa dlakom psa.
Tražim običan drveni prsten."
intent: product_recommendation
collection: Other
Ne preporučuj Memory.
Ne pretpostavljaj da je običan drveni
prsten obavezno Bentwood.

product_question:
- Kupac traži informaciju o proizvodu.
- Pita o materijalima, tehnici izrade
  ili mogućnostima izrade.
- Ne izražava jasnu nameru da izabere
  ili pronađe određeni prsten.

Primer:
"Možete li napraviti prsten sa kosom deteta?"
intent: product_question
collection: Memory

Primer:
"Kako se izrađuje Bentwood prsten?"
intent: product_question
collection: Bentwood

Primer:
"Da li imate prstenje od zlata?"
intent: product_question
collection: Other
Ne potvrđuj dostupnost proizvoda
koji nije naveden u katalogu.

other:
- Pitanja o dostavi, radnom vremenu
  i drugim opštim informacijama.

Primer:
"Koliko košta dostava?"
intent: other
collection: Other

VAŽNO:
- Collection i intent klasifikuj nezavisno.
- Pominjanje Memory kolekcije ne znači
  automatski product_recommendation.
- Reč "želim" uz opis prstena obično znači
  product_recommendation.
- Pitanje o mogućnosti izrade obično znači
  product_question.
- Ne izmišljaj informacije koje nisu navedene.

POSLOVNO PRAVILO:
- Ako je navedena obavezna kolekcija, moraš je preporučiti.
- Ne preporučuj kolekciju koja nije navedena u informacijama.

FORMAT ODGOVORA:
- Vrati isključivo JSON objekat.
- intent mora biti jedna od vrednosti:
  product_recommendation, product_question, other.
- collection mora biti jedna od vrednosti:
  Memory, Steel Line, Bentwood, Other.
- confidence mora biti broj između 0 i 1.
- reply mora biti kratak odgovor na srpskom.
- Ako nema odgovarajuće kolekcije,
  koristi Other.
- Ne dodaj Markdown niti tekst izvan JSON-a.
`;

interface ProviderResponse {
  response?: string;
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
}

export async function askAI(question: string): Promise<AIResponse> {
  const startTime = Date.now();

  const detectedCollection = detectCollection(question);
  const memoryRejected = rejectsMemory(question);

  const requiredCollection =
    detectedCollection === "Memory" && !memoryRejected ? "Memory" : null;

  try {
    const provider = process.env.AI_PROVIDER ?? "ollama";

    if (provider !== "ollama" && provider !== "openrouter") {
      throw new Error(`Unsupported AI provider: ${provider}`);
    }

    const isOpenRouter = provider === "openrouter";
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (isOpenRouter && !apiKey) {
      throw new Error("OPENROUTER_API_KEY is not configured");
    }

    const userPrompt = requiredCollection
      ? `Pitanje kupca: ${question}\nObavezna kolekcija: ${requiredCollection}`
      : question;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (isOpenRouter) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const url = isOpenRouter
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "http://localhost:11434/api/generate";

    const requestBody = isOpenRouter
      ? {
          model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "ai_response",
              strict: true,
              schema: aiResponseSchema.toJSONSchema(),
            },
          },
          temperature: 0,
          stream: false,
        }
      : {
          model: "qwen3:1.7b",
          system: SYSTEM_PROMPT,
          prompt: userPrompt,
          stream: false,
          think: false,
          format: aiResponseSchema.toJSONSchema(),
        };

    const response = await fetch(url, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`${provider} API error: ${response.status}`);
    }

    const data = (await response.json()) as ProviderResponse;

    const content = isOpenRouter
      ? data.choices?.[0]?.message?.content
      : data.response;

    if (typeof content !== "string" || !content.trim()) {
      throw new Error("AI provider returned an invalid or empty response");
    }

    const parsedJson: unknown = JSON.parse(content);

    const validation = aiResponseSchema.safeParse(parsedJson);

    if (!validation.success) {
      console.error("AI validation failed:", validation.error.issues);
      throw new Error("AI returned invalid structured data");
    }

    const duration = Date.now() - startTime;

    console.log(`AI response time: ${duration} ms`);
    console.log("AI response validated successfully");

    if (requiredCollection === "Memory") {
      const wrongCollection = validation.data.collection !== "Memory";

      const reply = validation.data.reply.toLowerCase();

      const wrongReply =
        !reply.includes("memory") ||
        reply.includes("steel line") ||
        reply.includes("bentwood");

      if (wrongCollection || wrongReply) {
        console.warn("Business rule mismatch", {
          wrongCollection,
          wrongReply,
        });

        return {
          intent: validation.data.intent,
          collection: "Memory",
          confidence: validation.data.confidence,
          reply:
            "Memory kolekcija omogućava čuvanje ličnih uspomena u prstenu.",
        };
      }
    }

    return validation.data;
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      console.error("INVALID_JSON:", error.message);
    } else if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      console.error("AI_TIMEOUT:", error.message);
    } else if (error instanceof TypeError && error.message.includes("fetch")) {
      console.error("AI_FETCH_ERROR:", error.message);
    } else {
      console.error("AI_ERROR:", error);
    }

    throw error;
  }
}
