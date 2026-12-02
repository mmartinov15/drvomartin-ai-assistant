import { classifyQuestion } from "./classifier.js";
import { generateResponse } from "./responseGenerator.js";
import type { Classification } from "../schemas/classification.js";
import { getTemplateResponse } from "./responseTemplates.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { rejectsMemory } from "./productRules.js";

import { extractRequestConstraints } from "./requestConstraints.js";

import { findMatchingProducts, type ProductMatch } from "./productMatcher.js";

import { decideResponse } from "./responseDecision.js";
import { buildBusinessResponse } from "./businessResponseBuilder.js";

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

  const constraints = extractRequestConstraints(
    normalizedQuestion,
    effectiveClassification,
  );

  if (constraints.explicitCollection) {
    collection = constraints.explicitCollection;
    effectiveClassification.collection = constraints.explicitCollection;
  }

  if (collection && constraints.excludedCollections.includes(collection)) {
    collection = undefined;
    effectiveClassification.collection = "Other";
  }

  // Step 4: Search catalog using structured criteria.
  const matchedProducts =
    effectiveClassification.intent === "product_recommendation" &&
    !constraints.hasCollectionConflict
      ? findMatchingProducts(normalizedQuestion, {
          ...(collection ? { collection } : {}),

          ...(effectiveClassification.productType
            ? {
                productType: effectiveClassification.productType,
              }
            : {}),

          productFeatures: effectiveClassification.productFeatures,

          purposes: effectiveClassification.purposes,

          excludedCollections: constraints.excludedCollections,

          excludedMaterials: negativePreferences.excludedMaterials,

          excludedFeatures: [...excludedFeatures],

          ...(options.catalog !== undefined
            ? { catalog: options.catalog }
            : {}),
        })
      : [];

  // Step 5: Generate customer-facing response.
  // Step 5: Generate business-aware customer response.
  const isRealCatalog = options.catalog !== undefined;

  const decision = decideResponse(
    normalizedQuestion,
    effectiveClassification,
    matchedProducts,
  );

  if (
    constraints.hasCollectionConflict &&
    effectiveClassification.intent === "product_recommendation"
  ) {
    decision.type = "custom_order";
    decision.reason = "incompatible_catalog_constraints";
    decision.requiresContact = true;
  }

  const businessReply = isRealCatalog
    ? buildBusinessResponse(decision, matchedProducts, normalizedQuestion)
    : null;

  const templateReply = getTemplateResponse(effectiveClassification);

  const reply =
    businessReply ??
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
