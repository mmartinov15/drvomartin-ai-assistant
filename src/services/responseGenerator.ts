
import { getCollection } from "../data/products.js";
import type { Classification } from "../schemas/classification.js";

export async function generateResponse(
  question: string,
  classification: Classification
): Promise<string> {
  const collection = getCollection(classification.collection);

  const productContext = collection
    ? JSON.stringify(collection, null, 2)
    : "Nije identifikovana konkretna kolekcija.";

  const systemPrompt = `
Ti si AI prodajni asistent brenda drvomARTin.

Odgovaraj na srpskom jeziku, ljubazno i jasno.

PRAVILA:
- Koristi samo dostavljene informacije o proizvodima.
- Ne izmišljaj cene, rokove izrade ili dostupnost.
- Ne preporučuj kolekciju koju je kupac odbio.
- Ako nema dovoljno podataka, postavi kratko pitanje.
- Odgovor neka bude kratak, najviše 3 rečenice.

KLASIFIKACIJA:
${JSON.stringify(classification)}

PODACI O PROIZVODU:
${productContext}
`;

  const response = await fetch(
    "http://localhost:11434/api/generate",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen3:1.7b",
        system: systemPrompt,
        prompt: question,
        stream: false,
        think: false
      }),
      signal: AbortSignal.timeout(60000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `Ollama request failed: ${response.status}`
    );
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("response" in data) ||
    typeof data.response !== "string"
  ) {
    throw new Error("Invalid Ollama response");
  }

  const reply = data.response.trim();

  if (!reply) {
    throw new Error("Ollama returned an empty reply");
  }

  return reply;
}
