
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

  
if (
  classification.intent === "product_recommendation" &&
  collection?.name === "Memory"
) {
  const mentionsMemory =
    reply.toLowerCase().includes("memory");

  const isQuestion = reply.endsWith("?");

  if (!mentionsMemory || isQuestion) {
    console.warn(
      "Generated reply failed basic checks; using fallback."
    );

    return (
      "Preporučujemo Memory kolekciju, koja omogućava " +
      "izradu personalizovanih prstenova sa uspomenama. " +
      "U prsten je moguće ugraditi dlaku ljubimca."
    );
  }
}


  return reply;
}
