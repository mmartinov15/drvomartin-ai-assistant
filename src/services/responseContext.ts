import { extractNegativePreferences } from "./negativePreferences.js";

import type { NegativePreferences } from "./negativePreferences.js";

export interface ResponseContext {
  question: string;
  negativePreferences: NegativePreferences;
  allowsBentwood: boolean;
  allowsSteelLine: boolean;
  allowsMemory: boolean;
  allowsWood: boolean;
}

export function createResponseContext(question: string = ""): ResponseContext {
  const negativePreferences = extractNegativePreferences(question);

  const { excludedCollections, excludedMaterials, excludedFeatures } =
    negativePreferences;

  const allowsWood = !excludedMaterials.includes("prirodno drvo");

  return {
    question,
    negativePreferences,

    allowsBentwood: allowsWood && !excludedCollections.includes("Bentwood"),

    allowsSteelLine:
      !excludedCollections.includes("Steel Line") &&
      !excludedMaterials.includes("nerđajući čelik"),

    allowsMemory:
      !excludedCollections.includes("Memory") &&
      !excludedCollections.includes("Steel Line") &&
      !excludedMaterials.includes("nerđajući čelik") &&
      !excludedFeatures.includes("memory"),

    allowsWood,
  };
}
