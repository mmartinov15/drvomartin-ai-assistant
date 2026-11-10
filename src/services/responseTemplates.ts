import type { Classification } from "../schemas/classification.js";

const recommendationTemplates = {
  Memory:
    "Za čuvanje ličnih uspomena preporučujemo Memory kolekciju. " +
    "U prsten je moguće ugraditi kosu, dlaku ljubimca ili pesak.",

  "Steel Line":
    "Preporučujemo Steel Line kolekciju, koja kombinuje " +
    "nerđajući čelik i prirodno drvo.",

  Bentwood:
    "Preporučujemo Bentwood kolekciju. " +
    "Ovi prstenovi se ručno izrađuju savijanjem slojeva drveta.",
} as const;

export function getTemplateResponse(
  classification: Classification,
): string | null {
  if (classification.intent !== "product_recommendation") {
    return null;
  }

  if (classification.collection === "Other") {
    return (
      "Izrađujemo različite vrste drvenog prstenja. " +
      "Da li želite prsten od punog drveta ili " +
      "prsten izrađen tehnikom savijanja drveta?"
    );
  }

  const collection = classification.collection;

  if (collection in recommendationTemplates) {
    return recommendationTemplates[
      collection as keyof typeof recommendationTemplates
    ];
  }

  return null;
}
