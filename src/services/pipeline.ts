import { classifyQuestion } from "./classifier.js";
import { generateResponse } from "./responseGenerator.js";
import type { Classification } from "../schemas/classification.js";

import { getTemplateResponse } from "./responseTemplates.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { extractRequestedFeatures } from "./featureExtractor.js";
import { rejectsMemory } from "./productRules.js";
import { extractRequestConstraints } from "./requestConstraints.js";

import { findMatchingProducts, type ProductMatch } from "./productMatcher.js";

import { decideResponse } from "./responseDecision.js";
import { matchStoreFaq } from "./storeFaq.js";
import { matchCategoryRequest } from "./categoryRouter.js";
import { buildBusinessResponse } from "./businessResponseBuilder.js";

import type {
  CollectionName,
  CatalogProduct,
  ProductFeature,
} from "../data/productCatalog.js";

export interface PipelineOptions {
  catalog?: CatalogProduct[];
  classifier?: (question: string) => Promise<Classification>;
}

export interface PipelineResult {
  question: string;
  classification: Classification;
  reply: string;
  matchedProducts: ProductMatch[];
  faqTopic?: string;
  categoryRoute?: string;
}

export async function processCustomerQuestion(
  question: string,
  options: PipelineOptions = {},
): Promise<PipelineResult> {
  const normalizedQuestion = question.trim();

  if (!normalizedQuestion) {
    throw new Error("Customer question cannot be empty");
  }

  // Step 0: General store questions are answered from verified facts,
  // without calling the AI model.
  const faq = matchStoreFaq(normalizedQuestion);

  if (faq) {
    return {
      question: normalizedQuestion,
      classification: {
        intent: "other",
        collection: "Other",
        productType: null,
        productFeatures: [],
        purposes: [],
        confidence: 1,
      },
      reply: faq.answer,
      matchedProducts: [],
      faqTopic: faq.topic,
    };
  }

  // Step 0b: Broad requests (wire, epoxy, steel and wood, engagement)
  // go straight to the right shop category.
  const category = matchCategoryRequest(normalizedQuestion);

  if (category) {
    return {
      question: normalizedQuestion,
      classification: {
        intent: "product_recommendation",
        collection: category.collection,
        productType: category.productType,
        productFeatures: [],
        purposes: category.route === "engagement" ? ["engagement"] : [],
        confidence: 1,
      },
      reply: category.answer,
      matchedProducts: [],
      categoryRoute: category.route,
    };
  }

  // Step 1: Classify customer request.
  const classifier = options.classifier ?? classifyQuestion;

  const classification = await classifier(normalizedQuestion);

  // Step 2: Extract explicit customer preferences.
  const negativePreferences = extractNegativePreferences(normalizedQuestion);

  const deterministicFeatures = extractRequestedFeatures(normalizedQuestion);

  const excludedFeatures = new Set<ProductFeature>(
    negativePreferences.excludedFeatures,
  );

  if (rejectsMemory(normalizedQuestion)) {
    excludedFeatures.add("memory");
  }

  // Step 3: Combine AI classification with deterministic
  // feature detection.
  const requiredFeatures = new Set<ProductFeature>([
    ...classification.productFeatures,
    ...deterministicFeatures,
  ]);

  if (classification.collection === "Memory") {
    requiredFeatures.add("memory");
  }

  // Explicit exclusions always take priority.
  for (const feature of excludedFeatures) {
    requiredFeatures.delete(feature);
  }

  // "standard" means a plain ring; it cannot be required together
  // with a specific feature such as wire or epoxy.
  if (requiredFeatures.size > 1) {
    requiredFeatures.delete("standard");
  }

  let collection: CollectionName | undefined;

  if (
    classification.collection === "Steel Line" ||
    classification.collection === "Bentwood"
  ) {
    collection = classification.collection;
  }

  if (requiredFeatures.has("memory") || requiredFeatures.has("crystal")) {
    collection = "Steel Line";
  } else if (
    requiredFeatures.has("wire") ||
    requiredFeatures.has("epoxy") ||
    requiredFeatures.has("geometry")
  ) {
    // These features exist only in the Bentwood collection.
    collection = "Bentwood";
  }

  if (
    classification.collection === "Memory" &&
    excludedFeatures.has("memory") &&
    !requiredFeatures.has("crystal")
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

  // Step 4: Validate explicit collection constraints.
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

  // Step 5: Search catalog using validated criteria.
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

  // Step 6: Determine business response.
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

  // Step 7: Return structured result.
  return {
    question: normalizedQuestion,
    classification: effectiveClassification,
    reply,
    matchedProducts,
  };
}
