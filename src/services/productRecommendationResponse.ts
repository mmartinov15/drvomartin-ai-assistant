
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

  if (product.stockStatus === "outofstock") {
    parts.push(
      "Ovaj proizvod trenutno nije označen kao dostupan na stanju.",
      " Pre poručivanja potrebno je potvrditi dostupnost i mogućnost izrade."
    );
  }


  return parts.join(" ");
}
