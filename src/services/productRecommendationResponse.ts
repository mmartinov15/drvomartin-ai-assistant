import type { ProductMatch } from "./productMatcher.js";

import { businessRules } from "../data/businessRules.js";
import { getProductMaterials } from "./productMaterials.js";
import { normalizeText } from "../utils/normalizeText.js";

export function buildProductRecommendationResponse(
  matches: ProductMatch[],
): string | null {
  const bestMatch = matches[0];

  if (!bestMatch) {
    return null;
  }

  const product = bestMatch.product;
  const materials = getProductMaterials(product);

  const selectedMaterials = bestMatch.matchedTerms.filter(
    (term) =>
      materials.selectable.some(
        (material) => normalizeText(material) === normalizeText(term),
      ) &&
      !materials.fixed.some(
        (material) => normalizeText(material) === normalizeText(term),
      ),
  );

  const parts: string[] = [];

  // Free ring sizer.
  if (product.productType === "ring_sizer") {
    parts.push(businessRules.ringSizer.message);
  } else {
    parts.push(`Preporučujemo model ${product.name}.`);
  }

  // Explain selectable materials.
  if (
    businessRules.variableProducts.explainSelectableMaterials &&
    selectedMaterials.length > 0
  ) {
    parts.push(
      `Među ponuđenim opcijama ovog modela nalaze se traženi materijali: ${selectedMaterials.join(", ")}.`,
      "Željene opcije možete izabrati na stranici proizvoda.",
    );
  }

  // Catalog price.
  if (product.price !== null && product.productType !== "ring_sizer") {
    const price = `${product.price.toLocaleString("sr-RS")} ${product.currency}`;

    if (
      product.wooType === "variable" &&
      businessRules.variableProducts.requireFinalPriceVerification
    ) {
      parts.push(
        `Trenutno prikazana cena u katalogu je ${price}.`,
        "Konačnu cenu proverite nakon izbora željenih opcija.",
      );
    } else {
      parts.push(`Cena je ${price}.`);
    }
  }

  // Product link.
  if (product.productUrl) {
    parts.push(`Proizvod možete pogledati ovde: ${product.productUrl}`);
  }

  // Availability.
  if (product.stockStatus === "outofstock") {
    parts.push(
      "Ovaj proizvod trenutno nije označen kao dostupan na stanju.",
      businessRules.unavailableProducts.contactMessage,
      businessRules.urls.contact,
    );
  }

  // Engagement ring size guidance.
  if (product.productType === "ring" && businessRules.engagement.askForSize) {
    parts.push(
      "Da li znate potrebnu veličinu prstena? Ukoliko niste sigurni, možete poručiti naš besplatan merač veličine.",
    );
  }

  return parts.join(" ");
}
