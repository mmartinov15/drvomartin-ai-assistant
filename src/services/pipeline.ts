import { classifyQuestion } from "./classifier.js";
import { generateResponse } from "./responseGenerator.js";
import type { Classification } from "../schemas/classification.js";
import { getTemplateResponse } from "./responseTemplates.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { rejectsMemory } from "./productRules.js";

import { findMatchingProducts, type ProductMatch } from "./productMatcher.js";

import { buildProductRecommendationResponse } from "./productRecommendationResponse.js";

import type {
  CollectionName,
  CatalogProduct,
  ProductFeature,
} from "../data/productCatalog.js";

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

  // Step 1: Classify customer request.
  const classification = await classifyQuestion(normalizedQuestion);

  // Step 2: Extract negative preferences.
  const negativePreferences = extractNegativePreferences(normalizedQuestion);

  const excludedFeatures = new Set<ProductFeature>(
    negativePreferences.excludedFeatures,
  );

  if (rejectsMemory(normalizedQuestion)) {
    excludedFeatures.add("memory");
  }

  // Step 3: Normalize classification.
  const requiredFeatures = new Set<ProductFeature>(
    classification.productFeatures,
  );

  if (classification.collection === "Memory") {
    requiredFeatures.add("memory");
  }

  for (const feature of excludedFeatures) {
    requiredFeatures.delete(feature);
  }

  let collection: CollectionName | undefined;

  if (
    classification.collection === "Steel Line" ||
    classification.collection === "Bentwood"
  ) {
    collection = classification.collection;
  }

  if (requiredFeatures.has("memory")) {
    collection = "Steel Line";
  }

  if (requiredFeatures.has("crystal")) {
    collection = "Steel Line";
  }

  if (
    classification.collection === "Memory" &&
    excludedFeatures.has("memory")
  ) {
    collection = undefined;
  }

  const effectiveClassification: Classification = {
    ...classification,
    collection:
      collection === "Steel Line" || collection === "Bentwood"
        ? collection
        : "Other",
    productFeatures: [...requiredFeatures],
    purposes: classification.purposes.filter(
      (purpose) => purpose !== "memory" || !excludedFeatures.has("memory"),
    ),
  };

  // Step 4: Search catalog using structured criteria.
  const matchedProducts =
    effectiveClassification.intent === "product_recommendation"
      ? findMatchingProducts(normalizedQuestion, {
          ...(collection ? { collection } : {}),

          ...(effectiveClassification.productType
            ? {
                productType: effectiveClassification.productType,
              }
            : {}),

          productFeatures: effectiveClassification.productFeatures,

          purposes: effectiveClassification.purposes,

          excludedCollections: negativePreferences.excludedCollections,

          excludedMaterials: negativePreferences.excludedMaterials,

          excludedFeatures: [...excludedFeatures],

          ...(options.catalog !== undefined
            ? { catalog: options.catalog }
            : {}),
        })
      : [];

  // Step 5: Generate customer-facing response.
  const isRealCatalogRecommendation =
    effectiveClassification.intent === "product_recommendation" &&
    options.catalog !== undefined;

  const productReply =
    isRealCatalogRecommendation && matchedProducts.length > 0
      ? buildProductRecommendationResponse(matchedProducts)
      : null;

  const noMatchReply =
    isRealCatalogRecommendation && matchedProducts.length === 0
      ? "Nisam pronašao proizvod koji odgovara svim vašim kriterijumima. " +
        "Da li biste razmotrili drugi materijal ili stil?"
      : null;

  const templateReply = getTemplateResponse(effectiveClassification);

  const reply =
    productReply ??
    noMatchReply ??
    templateReply ??
    (await generateResponse(normalizedQuestion, effectiveClassification));

  // Step 6: Return structured result.
  return {
    question: normalizedQuestion,
    classification: effectiveClassification,
    reply,
    matchedProducts,
  };
}
