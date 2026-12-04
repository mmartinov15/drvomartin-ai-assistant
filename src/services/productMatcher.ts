import {
  productCatalog,
  type CatalogProduct,
  type CollectionName,
  type ProductType,
  type ProductFeature,
  type ProductPurpose,
} from "../data/productCatalog.js";

import { extractMaterials } from "./materialExtractor.js";
import { extractNegativePreferences } from "./negativePreferences.js";
import { getProductMaterials } from "./productMaterials.js";
import { normalizeText } from "../utils/normalizeText.js";

export interface ProductMatch {
  product: CatalogProduct;
  score: number;
  matchedTerms: string[];
}

export interface ProductSearchOptions {
  collection?: CollectionName;
  productType?: ProductType;
  productFeatures?: ProductFeature[];
  purposes?: ProductPurpose[];
  excludedCollections?: string[];
  excludedMaterials?: string[];
  excludedFeatures?: ProductFeature[];
  minScore?: number;
  catalog?: CatalogProduct[];
}

function getProductType(product: CatalogProduct): ProductType {
  if (product.productType) {
    return product.productType;
  }

  const name = normalizeText(product.name);

  if (/\bmerac\b/u.test(name)) {
    return "ring_sizer";
  }

  if (/\bkutijic\w*/u.test(name)) {
    return "ring_box";
  }

  if (/\bburm\w*/u.test(name)) {
    return "wedding_bands";
  }

  return "ring";
}

function getProductFeatures(product: CatalogProduct): ProductFeature[] {
  const features = new Set<ProductFeature>(product.productFeatures ?? []);

  if (product.collection === "Memory") {
    features.add("memory");
  }

  return [...features];
}

function detectRequestedProductType(question: string): ProductType | undefined {
  const normalized = normalizeText(question);

  if (/\bmerac\b/u.test(normalized)) {
    return "ring_sizer";
  }

  if (/\bkutijic\w*/u.test(normalized)) {
    return "ring_box";
  }

  const rejectsWeddingBands = /\b(?:ne zelim|necu|bez|ali ne)\s+burm\w*/u.test(
    normalized,
  );

  if (rejectsWeddingBands) {
    return "ring";
  }

  if (/\bburm\w*/u.test(normalized)) {
    return "wedding_bands";
  }

  if (/\bprsten\w*/u.test(normalized)) {
    return "ring";
  }

  return undefined;
}

export function findMatchingProducts(
  question: string,
  options: ProductSearchOptions = {},
): ProductMatch[] {
  const catalog = options.catalog ?? productCatalog;
  const preferences = extractNegativePreferences(question);

  const excludedMaterials = new Set(
    [
      ...preferences.excludedMaterials,
      ...(options.excludedMaterials ?? []),
    ].map(normalizeText),
  );

  const excludedCollections = new Set([
    ...preferences.excludedCollections,
    ...(options.excludedCollections ?? []),
  ]);

  const excludedFeatures = new Set<ProductFeature>([
    ...preferences.excludedFeatures,
    ...(options.excludedFeatures ?? []),
  ]);

  const requiredFeatures = new Set<ProductFeature>(
    options.productFeatures ?? [],
  );

  if (options.collection === "Memory") {
    requiredFeatures.add("memory");
  }

  const requestedCollection =
    options.collection === "Memory" ? "Steel Line" : options.collection;

  const requestedType =
    options.productType ?? detectRequestedProductType(question);

  const requestedMaterials = extractMaterials(question)
    .filter((material) => !excludedMaterials.has(normalizeText(material.name)))
    .map((material) => material.name);

  const results: ProductMatch[] = [];

  for (const product of catalog) {
    const productType = getProductType(product);
    const productFeatures = getProductFeatures(product);

    const collection =
      product.collection === "Memory" ? "Steel Line" : product.collection;

    // 1. Required product type.
    if (requestedType && productType !== requestedType) {
      continue;
    }

    // 2. Required collection.
    if (requestedCollection && requestedCollection !== collection) {
      continue;
    }

    // 3. Excluded collections.
    if (excludedCollections.has(collection)) {
      continue;
    }

    // 4. Required product features.
    if (
      [...requiredFeatures].some(
        (feature) => !productFeatures.includes(feature),
      )
    ) {
      continue;
    }

    // 5. Excluded product features.
    if (productFeatures.some((feature) => excludedFeatures.has(feature))) {
      continue;
    }

    // 6. Memory products only when the customer asks for a keepsake.
    if (
      productFeatures.includes("memory") &&
      !requiredFeatures.has("memory") &&
      !(options.purposes ?? []).includes("memory")
    ) {
      continue;
    }

    // 7. Fixed and selectable materials.
    const materials = getProductMaterials(product);

    const hasExcludedMaterial = materials.fixed.some((material) =>
      excludedMaterials.has(normalizeText(material)),
    );

    if (hasExcludedMaterial) {
      continue;
    }

    const searchableMaterials = new Set(
      materials.searchable
        .map(normalizeText)
        .filter((material) => !excludedMaterials.has(material)),
    );

    const matchedTerms = requestedMaterials.filter((material) =>
      searchableMaterials.has(normalizeText(material)),
    );

    // 8. Required material matching.
    if (matchedTerms.length !== requestedMaterials.length) {
      continue;
    }

    if (matchedTerms.length < (options.minScore ?? 0)) {
      continue;
    }

    // 8. Ranking.
    let score = matchedTerms.length * 10;

    if (requestedType === productType) {
      score += 5;
    }

    if (requestedCollection === collection) {
      score += 5;
    }

    score += requiredFeatures.size * 5;

    for (const purpose of options.purposes ?? []) {
      if (product.purposes?.includes(purpose)) {
        score += 3;
      }
    }

    // Moderna priority for engagement rings.
    if (
      options.purposes?.includes("engagement") &&
      productType === "ring" &&
      /\bmoderna\b/u.test(normalizeText(product.name))
    ) {
      score += 10;
    }

    // Stock availability.
    if (product.stockStatus === "instock") {
      score += 3;
    }

    if (product.stockStatus === "outofstock") {
      score -= 10;
    }

    results.push({
      product,
      score,
      matchedTerms,
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
