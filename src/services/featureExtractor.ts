import type { ProductFeature } from "../data/productCatalog.js";

import { extractMaterials } from "./materialExtractor.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { normalizeText } from "../utils/normalizeText.js";

export function extractRequestedFeatures(question: string): ProductFeature[] {
  const normalized = normalizeText(question);
  const negative = extractNegativePreferences(question);

  const features = new Set<ProductFeature>();

  const materials = extractMaterials(question).filter(
    (material) => !negative.excludedMaterials.includes(material.name),
  );

  // Detect features from explicitly requested materials.
  for (const material of materials) {
    switch (material.type) {
      case "crystal":
        features.add("crystal");
        break;

      case "memory":
        features.add("memory");
        break;

      case "resin":
        features.add("epoxy");
        break;
    }
  }

  // Detect explicit Memory requests.
  if (
    /\bmemory\b/u.test(normalized) ||
    /\blicn\w*\s+uspomen\w*/u.test(normalized)
  ) {
    features.add("memory");
  }

  // Detect generic crystal requests.
  // Remove named crystals before checking generic terms.
  let genericText = normalized;

  for (const material of extractMaterials(question)) {
    if (material.type === "crystal") {
      genericText = genericText.split(material.matchedAlias).join(" ");
    }
  }

  if (
    /\bkristal\w*/u.test(genericText) ||
    /\bpoludrag\w*\s+kamen\w*/u.test(genericText)
  ) {
    features.add("crystal");
  }

  // Detect wire features.
  if (/\bzic\w*/u.test(normalized)) {
    features.add("wire");
  }

  // Detect geometric designs.
  if (/\bgeometrij\w*/u.test(normalized)) {
    features.add("geometry");
  }

  // Explicit exclusions always take priority.
  for (const feature of negative.excludedFeatures) {
    features.delete(feature);
  }

  return [...features];
}
