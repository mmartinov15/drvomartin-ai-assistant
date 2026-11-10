
import type { ProductMatch } from "./productMatcher.js";

export function buildProductRecommendationResponse(
  matches: ProductMatch[]
): string | null {
  const bestMatch = matches[0];

  if (!bestMatch) {
    return null;
  }

  const product = bestMatch.product;

  const parts: string[] = [
    `Preporučujemo model ${product.name}.`
  ];

  if (product.price !== null) {
    parts.push(
      `Cena je ${product.price.toLocaleString("sr-RS")} ${product.currency}.`
    );
  }

  if (product.productUrl) {
    parts.push(
      `Proizvod možete pogledati ovde: ${product.productUrl}`
    );
  }

  return parts.join(" ");
}
