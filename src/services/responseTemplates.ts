import type { Classification } from "../schemas/classification.js";

export function getTemplateResponse(
  classification: Classification,
): string | null {
  if (classification.intent !== "product_recommendation") {
    return null;
  }

  const { collection, productType, productFeatures, purposes } = classification;

  if (productType === "ring_sizer") {
    return (
      "U ponudi imamo merač veličine prstena, " +
      "koji vam može pomoći da odredite odgovarajuću veličinu."
    );
  }

  if (productType === "ring_box") {
    return "U ponudi imamo kutijice za prstenje.";
  }

  if (productFeatures.includes("memory") || collection === "Memory") {
    return (
      "Za čuvanje ličnih uspomena preporučujemo " +
      "Memory modele iz Steel Line kolekcije. " +
      "U prsten je moguće ugraditi kosu, dlaku ljubimca, " +
      "pesak ili druge odgovarajuće lične uspomene."
    );
  }

  if (productFeatures.includes("crystal")) {
    return (
      "Preporučujemo Steel Line modele sa kristalima " +
      "i poludragim kamenjem."
    );
  }

  if (productType === "wedding_bands") {
    if (collection === "Steel Line") {
      return "U ponudi imamo Steel Line burme sa čeličnom osnovom.";
    }

    if (collection === "Bentwood") {
      return "U ponudi imamo ručno izrađene Bentwood burme.";
    }

    return (
      "U ponudi imamo Bentwood i Steel Line burme. " +
      "Da li vam se više dopada potpuno drveni model " +
      "ili model sa čeličnom osnovom?"
    );
  }

  if (purposes.includes("engagement")) {
    return (
      "Za veridbu možemo preporučiti modele " +
      "iz Bentwood i Steel Line kolekcije. " +
      "Koji stil ili materijal vam se najviše dopada?"
    );
  }

  if (collection === "Steel Line") {
    return (
      "Preporučujemo Steel Line kolekciju, koja kombinuje " +
      "nerđajući čelik i prirodno drvo."
    );
  }

  if (collection === "Bentwood") {
    return (
      "Preporučujemo Bentwood kolekciju. " +
      "Ovi prstenovi se ručno izrađuju savijanjem slojeva drveta."
    );
  }

  return (
    "U ponudi imamo Bentwood i Steel Line prstenje. " +
    "Koji stil ili materijal vam se najviše dopada?"
  );
}
