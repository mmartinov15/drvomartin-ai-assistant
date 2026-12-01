import { classifyQuestion } from "./classifier.js";
import { generateResponse } from "./responseGenerator.js";
import type { Classification } from "../schemas/classification.js";
import { getTemplateResponse } from "./responseTemplates.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { detectCollection, rejectsMemory } from "./productRules.js";

import { findMatchingProducts, type ProductMatch } from "./productMatcher.js";
import { buildProductRecommendationResponse } from "./productRecommendationResponse.js";

import type { CollectionName, CatalogProduct } from "../data/productCatalog.js";

export interface PipelineOptions {
  catalog?: CatalogProduct[];
}
export interface PipelineResult {
  question: string;
  classification: Classification;
  reply: string;
  matchedProducts: ProductMatch[];
}

export async function processCustomerQuestion(
  question: string,
  options: PipelineOptions = {},
): Promise<PipelineResult> {
  const normalizedQuestion = question.trim();

  if (!normalizedQuestion) {
    throw new Error("Customer question cannot be empty");
  }

  // Step 1: Classify customer intent and collection.
  const classification = await classifyQuestion(normalizedQuestion);

  // Step 2: Find matching catalog products.
  const supportedCollections: CollectionName[] = [
    "Memory",
    "Steel Line",
    "Bentwood",
  ];

  const ruleBasedCollection = detectCollection(normalizedQuestion);

  const collection =
    ruleBasedCollection === "Memory" && !rejectsMemory(normalizedQuestion)
      ? "Memory"
      : supportedCollections.find((name) => name === classification.collection);

  const negativePreferences = extractNegativePreferences(normalizedQuestion);

  const excludesMemory =
    rejectsMemory(normalizedQuestion) ||
    negativePreferences.excludedFeatures.includes("memory");

  const effectiveCollection =
    collection === "Memory" && excludesMemory ? undefined : collection;

  const matchedProducts = findMatchingProducts(normalizedQuestion, {
    ...(effectiveCollection ? { collection: effectiveCollection } : {}),

    ...(options.catalog !== undefined ? { catalog: options.catalog } : {}),

    excludedMaterials: negativePreferences.excludedMaterials,
  }).filter((match) => {
    const product = match.product;

    const isMemoryProduct =
      product.productFeatures?.includes("memory") === true ||
      product.collection === "Memory";

    if (excludesMemory && isMemoryProduct) {
      return false;
    }

    if (negativePreferences.excludedCollections.includes(product.collection)) {
      return false;
    }

    const hasExcludedFeature =
      product.productFeatures?.some((feature) =>
        negativePreferences.excludedFeatures.includes(feature),
      ) ?? false;

    return !hasExcludedFeature;
  });

  // Step 3: Generate the customer-facing response.
  const isRealCatalogRecommendation =
    classification.intent === "product_recommendation" &&
    options.catalog !== undefined;

  const productReply = isRealCatalogRecommendation
    ? buildProductRecommendationResponse(matchedProducts)
    : null;

  const noMatchReply =
    isRealCatalogRecommendation && matchedProducts.length === 0
      ? "Nisam pronašao proizvod koji odgovara vašem zahtevu " +
        "među trenutno dostupnim proizvodima u katalogu. " +
        "Možete li mi reći koji materijal ili vrstu prstena želite?"
      : null;

  const templateReply = getTemplateResponse(classification);

  const reply =
    productReply ??
    noMatchReply ??
    templateReply ??
    (await generateResponse(normalizedQuestion, classification));

  // Step 4: Return the structured result.
  return {
    question: normalizedQuestion,
    classification,
    reply,
    matchedProducts,
  };
}
