import type { ProductFeature } from "../data/productCatalog.js";

export interface NegativePreferences {
  excludedCollections: string[];
  excludedMaterials: string[];
  excludedFeatures: ProductFeature[];
}

export function extractNegativePreferences(
  question: string,
): NegativePreferences {
  const normalized = question
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "dj");

  const result: NegativePreferences = {
    excludedCollections: [],
    excludedMaterials: [],
    excludedFeatures: [],
  };

  // Detect explicit collection rejection.
  if (
    /\b(?:ne zelim|ne bih|necu|bez|ali ne)\s+memory\b/u.test(normalized) ||
    /\b(?:ne zelim|ne bih|necu|bez|ali ne)\s+(?:\w+\s+){0,4}uspomen\w*/u.test(
      normalized,
    )
  ) {
    result.excludedCollections.push("Memory");
    result.excludedFeatures.push("memory");
  }

  // Detect material rejection in short phrases.
  const materialRules = [
    {
      material: "dlaka ljubimca",
      pattern: /\b(?:bez|ne zelim|ne bih|necu)\s+(?:\w+\s+){0,3}dlak\w*/u,
    },
    {
      material: "nerđajući čelik",
      pattern: /\b(?:bez|ne zelim|ne bih|necu)\s+(?:\w+\s+){0,3}celik\w*/u,
    },
    {
      material: "ametist",
      pattern: /\b(?:bez|ne zelim|ne bih|necu)\s+(?:\w+\s+){0,3}ametist\w*/u,
    },
    {
      material: "maslina",
      pattern:
        /\b(?:bez|ne zelim|ne bih|necu|ali ne)\s+(?:\w+\s+){0,3}maslin\w*/u,
    },
  ];

  for (const rule of materialRules) {
    if (rule.pattern.test(normalized)) {
      result.excludedMaterials.push(rule.material);
    }
  }

  return result;
}
