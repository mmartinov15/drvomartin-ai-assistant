import { productCatalog, type CatalogProduct } from "../data/productCatalog.js";

import type { CollectionName } from "../data/productCatalog.js";

export interface ProductMatch {
  product: CatalogProduct;
  score: number;
  matchedTerms: string[];
}

export interface ProductSearchOptions {
  collection?: CollectionName;
  excludedMaterials?: string[];
  minScore?: number;
  catalog?: CatalogProduct[];
}

const materialKeywords: Record<string, string[]> = {
  "nerđajući čelik": [
    "čelik",
    "čelika",
    "čeliku",
    "čelikom",
    "čelični",
    "čeličnog",
    "nerđajući čelik",
  ],
  maslina: ["maslina", "masline", "maslinovo", "maslinovog"],
  ametist: ["ametist", "ametista"],
  ebony: ["ebony", "ebanovina"],
  tirkiz: ["tirkiz", "tirkiza"],
  "dlaka ljubimca": ["dlaka", "dlakom", "dlaku"],
  "prirodno drvo": ["drvo", "drveta", "drveni", "drvenog"],

  "dečja kosa": [
    "dečja kosa",
    "dečjom kosom",
    "dečje kose",
    "decija kosa",
    "decijom kosom",
    "kosa deteta",
    "kosom deteta",
  ],
  amarant: ["amarant", "amaranta", "amarantom"],
  tikovina: ["tikovina", "tikovine", "tikovinom", "tikovog"],
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "dj")
    .normalize("NFC");
}

function matchesKeyword(question: string, keyword: string): boolean {
  const variants = materialKeywords[keyword] ?? [keyword];

  return variants.some((variant) => {
    const normalizedVariant = normalizeText(variant);

    const escaped = normalizedVariant.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = `(?:^|[^\\p{L}])${escaped}(?!\\p{L})`;

    return new RegExp(pattern, "u").test(question);
  });
}

function getProductTypeScore(question: string, productName: string): number {
  const normalizedQuestion = normalizeText(question);
  const normalizedName = normalizeText(productName);

  const mentionsWeddingBands = /\bburm[a-z]*\b/u.test(normalizedQuestion);

  const rejectsWeddingBands = /\b(?:ne zelim|necu|bez)\s+burm[a-z]*\b/u.test(
    normalizedQuestion,
  );

  const wantsWeddingBands = mentionsWeddingBands && !rejectsWeddingBands;

  const wantsSingleRing =
    rejectsWeddingBands ||
    (/\bprsten[a-z]*\b/u.test(normalizedQuestion) && !wantsWeddingBands);

  const isWeddingBands = /\bburm[a-z]*\b/u.test(normalizedName);

  if (rejectsWeddingBands && isWeddingBands) {
    return -100;
  }

  if (wantsWeddingBands) {
    return isWeddingBands ? 2 : -2;
  }

  if (wantsSingleRing) {
    return isWeddingBands ? -2 : 2;
  }

  return 0;
}

export function findMatchingProducts(
  question: string,
  options: ProductSearchOptions = {},
): ProductMatch[] {
  const normalizedQuestion = normalizeText(question);
  const results: ProductMatch[] = [];

  const catalog = options.catalog ?? productCatalog;

  for (const product of catalog) {
    const normalizedQuestion = normalizeText(question);

    const rejectsWeddingBands = /\b(?:ne zelim|necu|bez)\s+burm[a-z]*\b/u.test(
      normalizedQuestion,
    );

    if (
      rejectsWeddingBands &&
      /\bburm[a-z]*\b/u.test(normalizeText(product.name))
    ) {
      continue;
    }

    // Filter by collection when explicitly provided.
    // Support legacy Memory classification during migration.
    const isMemoryProduct =
      product.productFeatures?.includes("memory") === true ||
      product.collection === "Memory";

    if (options.collection === "Memory") {
      if (!isMemoryProduct) {
        continue;
      }
    } else if (
      options.collection &&
      product.collection !== options.collection
    ) {
      continue;
    }

    // Exclude products containing rejected materials.
    const hasExcludedMaterial =
      options.excludedMaterials?.some((excluded) =>
        product.materials.some(
          (material) => normalizeText(material) === normalizeText(excluded),
        ),
      ) ?? false;

    if (hasExcludedMaterial) {
      continue;
    }

    const matchedTerms = product.materials.filter((material) =>
      matchesKeyword(normalizedQuestion, material),
    );

    const materialScore = matchedTerms.length;

    if (materialScore < (options.minScore ?? 1)) {
      continue;
    }

    const score = materialScore + getProductTypeScore(question, product.name);

    results.push({
      product,
      score,
      matchedTerms,
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
