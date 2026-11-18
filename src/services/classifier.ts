import { detectPurchaseIntent } from "./intentRules.js";

import {
  classificationSchema,
  type Classification,
} from "../schemas/classification.js";

export async function classifyQuestion(
  question: string,
): Promise<Classification> {
  const response = await fetch("http://localhost:11434/api/generate", {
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
        `,
      prompt: question,
      stream: false,
      think: false,
      format: classificationSchema.toJSONSchema(),
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}`);
  }

  const data = (await response.json()) as {
    response: string;
  };

  const parsed: unknown = JSON.parse(data.response);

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
