import "dotenv/config";

import { detectPurchaseIntent } from "./intentRules.js";

import {
  classificationSchema,
  type Classification,
} from "../schemas/classification.js";

const SYSTEM_PROMPT = `
Ti si klasifikator pitanja kupaca brenda drvomARTin.

Tvoj zadatak je samo klasifikacija.
Ne piši odgovor kupcu.

KOLEKCIJE:
- Memory: prstenje sa kosom, dlakom, peskom
  ili drugim ličnim uspomenama.
- Steel Line: prstenje od čelika i drveta.
- Bentwood: prstenje od savijenih slojeva drveta.
- Other: kada nijedna kolekcija nije jasno određena.

PRAVILA ZA IZBOR KOLEKCIJE:
- Memory izaberi samo kada kupac pominje kosu,
  dlaku, uspomenu, pesak ili drugi materijal
  koji želi da sačuva u prstenu.
- Steel Line izaberi kada kupac jasno traži
  čelik, metalni prsten ili Steel Line kolekciju.
- Bentwood izaberi kada kupac jasno pominje
  Bentwood, savijeno drvo ili slojeve drveta.
- Ako kupac navodi samo vrste drveta
  (npr. amarant i tikovina), izaberi Other.
- Ako nema dovoljno informacija da se
  odredi kolekcija, izaberi Other.
- Nemoj zaključivati da je proizvod Memory
  samo zato što kupac želi personalizovan prsten.

NAMERA:

product_recommendation:
- Kupac izražava želju, potrebu ili nameru
  da pronađe ili naruči određeni prsten.
- Ne mora izričito da kaže reč "prsten".
- Izrazi "želim", "tražim", "voleo bih"
  i "hoću" uz opis željenog proizvoda
  označavaju product_recommendation.
- Ako kupac želi da sačuva uspomenu
  u prstenu, to je product_recommendation.
- Ako odbija jedan proizvod, ali traži
  drugi, to je product_recommendation.

product_question:
- Kupac traži informaciju o proizvodu,
  materijalu ili mogućnosti izrade.
- Ne izražava jasnu želju da izabere
  ili naruči proizvod.

other:
- Pitanja koja nisu o izboru,
  karakteristikama ili izradi proizvoda.

PRAVILA:
- Ako kupac odbija jednu kolekciju,
  nemoj je birati kao preporuku.
- Ako traži običan drveni prsten,
  ne pretpostavljaj da je to Bentwood.
- Ne izmišljaj proizvode.
- Vrati isključivo JSON.
`;

export async function classifyQuestion(
  question: string,
): Promise<Classification> {
  const provider = process.env.AI_PROVIDER ?? "ollama";

  if (provider !== "ollama" && provider !== "openrouter") {
    throw new Error(`Unsupported AI provider: ${provider}`);
  }

  const isOpenRouter = provider === "openrouter";

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (isOpenRouter && !apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const url = isOpenRouter
    ? "https://openrouter.ai/api/v1/chat/completions"
    : "http://localhost:11434/api/generate";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (isOpenRouter) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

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
            content: question,
          },
        ],

        response_format: {
          type: "json_schema",
          json_schema: {
            name: "product_classification",
            strict: true,
            schema: classificationSchema.toJSONSchema(),
          },
        },

        temperature: 0,
        stream: false,
      }
    : {
        model: "qwen3:1.7b",
        system: SYSTEM_PROMPT,
        prompt: question,
        stream: false,
        think: false,
        format: classificationSchema.toJSONSchema(),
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

  const data = (await response.json()) as {
    response?: string;
    choices?: Array<{
      message?: {
        content?: string | null;
      };
    }>;
  };

  const content = isOpenRouter
    ? data.choices?.[0]?.message?.content
    : data.response;

  if (!content) {
    throw new Error(`${provider} returned an empty response`);
  }

  const parsed: unknown = JSON.parse(content);

  const classification = classificationSchema.parse(parsed);

  const detectedIntent = detectPurchaseIntent(question);

  if (
    detectedIntent === "product_recommendation" &&
    classification.intent !== detectedIntent
  ) {
    console.log("Intent corrected by business rule", {
      original: classification.intent,
      corrected: detectedIntent,
    });

    return {
      ...classification,
      intent: detectedIntent,
    };
  }

  return classification;
}
