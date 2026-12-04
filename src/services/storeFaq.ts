import { storeFaq, type StoreFaqEntry } from "../data/storeKnowledge.js";
import { normalizeText } from "../utils/normalizeText.js";
import { extractMaterials } from "./materialExtractor.js";
import { extractRequestedFeatures } from "./featureExtractor.js";

// Words that show the customer is asking about a specific product.
const PRODUCT_SPECIFIC =
  /\b(bentwood|steel line|memory|moderna|celik\w*|smol\w*|epoxy|zic\w*|kristal\w*|ametist\w*)\b/u;

/**
 * Returns a verified answer when the question is a general store question
 * (size, delivery, payment...) and not a request for a specific product.
 * Specific product requests go to the product pipeline instead.
 */
export function matchStoreFaq(question: string): StoreFaqEntry | null {
  const normalized = normalizeText(question);

  const asksForSpecificProduct =
    PRODUCT_SPECIFIC.test(normalized) ||
    extractMaterials(question).length > 0 ||
    extractRequestedFeatures(question).some(
      (feature) => feature !== "standard",
    );

  for (const entry of storeFaq) {
    if (!entry.patterns.some((pattern) => pattern.test(normalized))) {
      continue;
    }

    // Gold/silver and engraving are answered even inside product requests:
    // the answer is always "we don't make that".
    if (
      asksForSpecificProduct &&
      !["metals", "engraving"].includes(entry.topic)
    ) {
      return null;
    }

    return entry;
  }

  return null;
}
