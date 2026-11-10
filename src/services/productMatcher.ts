
import {
  productCatalog,
  type CatalogProduct
} from "../data/productCatalog.js";

export interface ProductMatch {
  product: CatalogProduct;
  score: number;
  matchedTerms: string[];
}

const materialKeywords: Record<string, string[]> = {
  "nerđajući čelik": [
  "čelik",
  "čelika",
  "čeliku",
  "čelikom",
  "čelični",
  "čeličnog",
  "nerđajući čelik"
],
  "maslina": ["maslina", "masline", "maslinovo", "maslinovog"],
  "ametist": ["ametist", "ametista"],
  "ebony": ["ebony", "ebanovina"],
  "tirkiz": ["tirkiz", "tirkiza"],
  "dlaka ljubimca": ["dlaka", "dlakom", "dlaku"],
  "prirodno drvo": ["drvo", "drveta", "drveni", "drvenog"]
};


function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "dj")
    .normalize("NFC");
}




function matchesKeyword(
  question: string,
  keyword: string
): boolean {
  const variants = materialKeywords[keyword] ?? [keyword];

  return variants.some((variant) => {
    const normalizedVariant = normalizeText(variant);

    const escaped = normalizedVariant.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const pattern =
      `(?:^|[^\\p{L}])${escaped}(?!\\p{L})`;

    return new RegExp(pattern, "u").test(question);
  });
}



export function findMatchingProducts(
  question: string
): ProductMatch[] {
  const normalizedQuestion = normalizeText(question);

  const results: ProductMatch[] = [];

  for (const product of productCatalog) {


    // if (product.collection === "Steel Line") {
    // console.log("DEBUG PRODUCT:", product.name);

    // for (const material of product.materials) {
    //     console.log({
    //     material,
    //     dictionaryEntry: materialKeywords[material],
    //     matched: matchesKeyword(normalizedQuestion, material)
    //     });
    // }
    // }


    const matchedTerms = product.materials.filter(
      (material) =>
        matchesKeyword(normalizedQuestion, material)
    );

    if (matchedTerms.length === 0) {
      continue;
    }

    results.push({
      product,
      score: matchedTerms.length,
      matchedTerms
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
