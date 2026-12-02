import type { ProductFeature } from "../data/productCatalog.js";

import { extractMaterials } from "./materialExtractor.js";
import { normalizeText } from "../utils/normalizeText.js";

export interface NegativePreferences {
  excludedCollections: string[];
  excludedMaterials: string[];
  excludedFeatures: ProductFeature[];
}

export function extractNegativePreferences(
  question: string,
): NegativePreferences {
  const normalized = normalizeText(question);

  const excludedCollections = new Set<string>();
  const excludedMaterials = new Set<string>();
  const excludedFeatures = new Set<ProductFeature>();

  const negativePattern =
    /\b(?:ne zelim|ne bih|necu|ne trazim|ali ne|bez|ne)\s+(.+?)(?=[.!?;,]|\s+(?:ali|nego|vec|zelim|trazim|hocu)\s+|$)/gu;

  for (const match of normalized.matchAll(negativePattern)) {
    const phrase = match[1]?.trim();

    if (!phrase) continue;

    // Collection exclusions.
    if (/\bbentwood\b/u.test(phrase)) {
      excludedCollections.add("Bentwood");
    }

    if (/\bsteel\s+line\b/u.test(phrase)) {
      excludedCollections.add("Steel Line");
    }

    if (/\bmemory\b/u.test(phrase) || /\buspomen\w*/u.test(phrase)) {
      excludedCollections.add("Memory");
      excludedFeatures.add("memory");
    }

    // Material exclusions.
    const materials = extractMaterials(phrase);

    for (const material of materials) {
      excludedMaterials.add(material.name);

      if (material.type === "resin") {
        excludedFeatures.add("epoxy");
      }
    }

    // Remove specific crystal names before detecting
    // generic crystal feature exclusions.
    let genericPhrase = phrase;

    for (const material of materials) {
      if (material.type === "crystal") {
        genericPhrase = genericPhrase.split(material.matchedAlias).join(" ");
      }
    }

    // Feature exclusions.
    if (/\bzic\w*/u.test(phrase)) {
      excludedFeatures.add("wire");
    }

    if (/\bgeometrij\w*/u.test(phrase)) {
      excludedFeatures.add("geometry");
    }

    if (
      /\bkristal\w*/u.test(genericPhrase) ||
      /\bpoludrag\w*\s+kamen\w*/u.test(genericPhrase)
    ) {
      excludedFeatures.add("crystal");
    }
  }

  return {
    excludedCollections: [...excludedCollections],
    excludedMaterials: [...excludedMaterials],
    excludedFeatures: [...excludedFeatures],
  };
}
