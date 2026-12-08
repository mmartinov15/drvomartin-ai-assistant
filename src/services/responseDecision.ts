import type { Classification } from "../schemas/classification.js";
import type { ProductMatch } from "./productMatcher.js";
import type { ResponseDecision } from "../data/responseTypes.js";

import { businessRules } from "../data/businessRules.js";
import { extractMaterials } from "./materialExtractor.js";
import { extractNegativePreferences } from "./negativePreferences.js";

export function decideResponse(
  question: string,
  classification: Classification,
  matches: ProductMatch[],
): ResponseDecision {
  const best = matches[0]?.product;

  const negative = extractNegativePreferences(question);

  const requestedMaterials = extractMaterials(question).filter(
    (material) => !negative.excludedMaterials.includes(material.name),
  );

  const specificMaterials = requestedMaterials.filter(
    (material) => material.name !== "prirodno drvo",
  );

  const hasSpecificPreferences =
    specificMaterials.length > 0 ||
    classification.productFeatures.length > 0 ||
    classification.collection !== "Other";

  // 1. Memory products require direct contact.
  if (
    businessRules.memory.requiresContact &&
    (classification.productFeatures.includes("memory") ||
      classification.collection === "Memory") &&
    !negative.excludedFeatures.includes("memory")
  ) {
    return {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    };
  }

  // 2. Informational questions.
  if (classification.intent !== "product_recommendation") {
    return {
      type: "informational",
      reason: "informational_question",
      requiresContact: false,
    };
  }

  // 3. Ring sizer.
  if (classification.productType === "ring_sizer") {
    return {
      type: "product_recommendation",
      reason: "free_ring_sizer",
      requiresContact: false,
    };
  }

  // 4. Generic wedding bands request.
  if (
    classification.productType === "wedding_bands" &&
    !hasSpecificPreferences &&
    businessRules.weddingBands.allowCategoryRecommendation
  ) {
    return {
      type: "category_recommendation",
      reason: "general_wedding_bands_request",
      requiresContact: false,
    };
  }

  // 5. General engagement ring request.
  if (
    classification.purposes.includes("engagement") &&
    !hasSpecificPreferences
  ) {
    return {
      type: "clarification",
      reason: "engagement_preferences_required",
      requiresContact: false,
    };
  }

  // 6. General ring request.
  if (
    businessRules.generalRingRecommendation.askForPreferences &&
    (classification.productType === "ring" ||
      classification.productType === null) &&
    !hasSpecificPreferences
  ) {
    return {
      type: "clarification",
      reason: "ring_preferences_required",
      requiresContact: false,
    };
  }

  // 7. No matching product.
  if (!best) {
    return {
      type: "custom_order",
      reason: "no_catalog_match",
      requiresContact: true,
    };
  }

  // 8. Selected Memory product.
  if (
    best.productFeatures?.includes("memory") ||
    best.collection === "Memory"
  ) {
    return {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    };
  }

  // 9. Unavailable product.
  if (
    best.stockStatus === "outofstock" &&
    businessRules.unavailableProducts.requiresContact
  ) {
    return {
      type: "contact_required",
      reason: "product_unavailable",
      requiresContact: true,
    };
  }

  // 10. Standard product recommendation.
  return {
    type: "product_recommendation",
    reason: "matching_catalog_product",
    requiresContact: false,
  };
}
