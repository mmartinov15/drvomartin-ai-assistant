
import {
  classificationSchema,
  type Classification,
} from "../schemas/classification.js";

export async function classifyQuestion(
  question: string
): Promise<Classification> {
  const response = await fetch(
    "http://localhost:11434/api/generate",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        model: "qwen3:1.7b",
        system: `
Ti si klasifikator pitanja kupaca brenda drvomARTin.

Tvoj zadatak je samo klasifikacija.
Ne piši odgovor kupcu.

KOLEKCIJE:
- Memory: prstenje sa kosom, dlakom, peskom
  ili drugim ličnim uspomenama.
- Steel Line: prstenje od čelika i drveta.
- Bentwood: prstenje od savijenih slojeva drveta.
- Other: kada nijedna kolekcija nije jasno određena.

NAMERA:
- product_recommendation: kupac želi, traži
  ili bira prsten.
- product_question: kupac traži informacije
  o proizvodu ili mogućnostima izrade.
- other: pitanja koja nisu o izboru
  ili karakteristikama proizvoda.

PRAVILA:
- Ako kupac odbija jednu kolekciju,
  nemoj je birati kao preporuku.
- Ako traži običan drveni prsten,
  ne pretpostavljaj da je to Bentwood.
- Ne izmišljaj proizvode.
- Vrati isključivo JSON.
        `,
        prompt: question,
        stream: false,
        think: false,
        format: classificationSchema.toJSONSchema(),
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Ollama API error: ${response.status}`
    );
  }

  const data = (await response.json()) as {
    response: string;
  };

  const parsed: unknown = JSON.parse(data.response);

  return classificationSchema.parse(parsed);
}
