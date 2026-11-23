import "dotenv/config";

import { getCollection } from "../data/products.js";
import type { Classification } from "../schemas/classification.js";

export async function generateResponse(
  question: string,
  classification: Classification,
): Promise<string> {
  const collection = getCollection(classification.collection);

  const productContext = collection
    ? JSON.stringify(collection, null, 2)
    : "Nije identifikovana konkretna kolekcija.";

  const systemPrompt = `
Ti si AI prodajni asistent brenda drvomARTin.

Odgovaraj na srpskom jeziku, ljubazno i jasno.

PRAVILA:
- Odgovaraj isključivo na srpskom jeziku.
- Obraćaj se kupcu direktno, ljubazno i prirodno.
- Koristi samo dostavljene informacije o proizvodima.
- Ne izmišljaj cene, rokove izrade ili dostupnost.
- Ne preporučuj kolekciju koju je kupac odbio.
- Ne ponavljaj korisničko pitanje.
- Ne pretvaraj korisnički zahtev u novo pitanje.

AKO JE NAMERA product_recommendation:
- Preporuči odgovarajuću kolekciju ako je identifikovana.
- Objasni jednom rečenicom zašto odgovara zahtevu.
- Ako kolekcija nije identifikovana, zatraži pojašnjenje.

AKO JE NAMERA product_question:
- Odgovori na pitanje koristeći dostupne podatke.
- Ako podaci nisu dovoljni, jasno reci šta nije poznato.

AKO JE NAMERA other:
- Ne izmišljaj preporuku proizvoda.

STIL:
- Najviše 3 kratke rečenice.
- Bez nepotrebnih uvoda.
- Bez marketinških preterivanja.

KLASIFIKACIJA:
${JSON.stringify(classification)}

PODACI O PROIZVODU:
${productContext}
`;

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
            content: systemPrompt,
          },
          {
            role: "user",
            content: question,
          },
        ],
        temperature: 0,
        stream: false,
      }
    : {
        model: "qwen3:1.7b",
        system: systemPrompt,
        prompt: question,
        stream: false,
        think: false,
      };

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`${provider} request failed: ${response.status}`);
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

  if (typeof content !== "string" || !content.trim()) {
    throw new Error(`${provider} returned an invalid or empty reply`);
  }

  const reply = content.trim();

  if (
    classification.intent === "product_recommendation" &&
    collection?.name === "Memory"
  ) {
    const mentionsMemory = reply.toLowerCase().includes("memory");
    const isQuestion = reply.endsWith("?");

    if (!mentionsMemory || isQuestion) {
      console.warn("Generated reply failed basic checks; using fallback.");

      return (
        "Preporučujemo Memory kolekciju, koja omogućava " +
        "izradu personalizovanih prstenova sa uspomenama. " +
        "U prsten je moguće ugraditi dlaku ljubimca."
      );
    }
  }

  return reply;
}
