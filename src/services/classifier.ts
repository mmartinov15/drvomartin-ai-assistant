import "dotenv/config";

import { detectPurchaseIntent } from "./intentRules.js";

import {
  classificationSchema,
  type Classification,
} from "../schemas/classification.js";

const SYSTEM_PROMPT = `
Ti si klasifikator pitanja kupaca brenda drvomARTin.

Tvoj zadatak je da klasifikuješ zahtev kupca.
Ne piši odgovor kupcu.
Vrati isključivo JSON prema zadatoj šemi.

PONUDA BRENDA:

1. Bentwood
- Prstenje i burme od savijenih slojeva drveta.
- Standardni modeli.
- Modeli sa epoxy smolom.
- Modeli sa metalnom žicom.
- Geometrijski modeli.

2. Steel Line
- Prstenje i burme sa osnovom od nerđajućeg čelika.
- Modeli sa prirodnim drvetom.
- Modeli sa pravim kristalima i poludragim kamenjem.
- Memory modeli sa ličnim uspomenama.

3. Dodatni proizvodi
- Kutijice za prstenje.
- Merač veličine prstena.

COLLECTION:

- Bentwood: kada kupac jasno traži Bentwood,
  savijeno drvo, epoxy smolu, geometrijski model
  ili model sa metalnom žicom.
- Steel Line: kada kupac jasno traži čeličnu osnovu,
  Steel Line, Memory ili pravi kristal.
- Other: kada kolekcija nije određena ili kupac
  traži dodatni proizvod.
- Nikada ne vraćaj Memory kao vrednost collection.
  Memory pripada Steel Line kolekciji.
- Samo pominjanje drveta ne određuje kolekciju.
- Ne pretpostavljaj kolekciju ako nema dovoljno podataka.

PRODUCT TYPE:

- ring: pojedinačni prsten.
- wedding_bands: burme ili par burmi.
- ring_box: kutijica za prstenje.
- ring_sizer: merač veličine prstena.
- other: drugi proizvod.
- null: tip proizvoda nije određen.

PRODUCT FEATURES:

- standard: kupac izričito traži običan model
  bez posebnih dodataka.
- epoxy: epoxy smola.
- wire: metalna žica.
- geometry: geometrijski oblik.
- crystal: pravi kristali ili poludrago kamenje.
- memory: lične uspomene poput kose,
  dlake ljubimca, peska ili perja.

PRAVILA ZA KARAKTERISTIKE:

- Memory postoji isključivo u Steel Line kolekciji.
- Pravi kristali postoje isključivo u Steel Line kolekciji.
- Tirkizna boja smole nije tirkizni kristal.
- Geometrijski modeli pripadaju Bentwood kolekciji.
- Personalizacija sama po sebi ne znači Memory.
- Ako karakteristika nije određena, vrati prazan niz.
- Ne dodaj karakteristike koje kupac odbija.
- Ne izmišljaj karakteristike proizvoda.

PURPOSES:

- engagement: veridba ili verenički prsten.
- wedding: venčanje ili burme.
- gift: poklon.
- memory: čuvanje lične uspomene.
- personal: kupovina za sebe.

PRAVILA ZA NAMENU:

- Verenički prsten ne određuje kolekciju.
- Burme ne određuju kolekciju.
- Poklon ne određuje kolekciju.
- Ako namena nije poznata, vrati prazan niz.
- Namena memory podrazumeva karakteristiku memory.

INTENT:

product_recommendation:
- Kupac želi da pronađe, izabere ili naruči proizvod.
- Kupac navodi naziv proizvoda ili kategorije
  kao zahtev za pregled ponude.
- Primeri: "burme", "verenički prsten",
  "Memory", "prsten od masline".
- Kupac odbija jedan proizvod, ali traži drugi.

product_question:
- Kupac traži informacije o materijalu,
  proizvodu, održavanju ili mogućnosti izrade.
- Kupac pita za cenu, veličinu ili dostupnost,
  bez jasnog zahteva za preporuku.

other:
- Pitanja koja nisu povezana sa ponudom proizvoda.

OPŠTA PRAVILA:

- Razumi srpski jezik sa dijakritičkim znacima
  i bez njih.
- Razumi kratke upite i gramatičke varijacije.
- Razlikuj pozitivan zahtev od negacije.
- Ako kupac želi Memory bez dlake ljubimca,
  zadrži memory karakteristiku.
- Ako kupac odbija Memory u celini,
  nemoj dodavati memory karakteristiku.
- Ako kupac odbija kolekciju, nemoj je birati.
- Ne izmišljaj proizvode, materijale ili namenu.
- Confidence mora biti između 0 i 1.
- Vrati sva polja definisana JSON šemom.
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
