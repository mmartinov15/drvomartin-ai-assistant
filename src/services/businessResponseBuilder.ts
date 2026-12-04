import type { ResponseDecision } from "../data/responseTypes.js";
import type { ProductMatch } from "./productMatcher.js";

import { businessRules } from "../data/businessRules.js";
import { buildProductRecommendationResponse } from "./productRecommendationResponse.js";
import { normalizeText } from "../utils/normalizeText.js";
import { createResponseContext } from "./responseContext.js";

function contactLine(): string {
  return (
    `Pozovite nas na ${businessRules.contact.phone}, ` +
    `pišite na ${businessRules.contact.email} ` +
    `ili nam pošaljite poruku: ${businessRules.urls.contact}`
  );
}

export function buildBusinessResponse(
  decision: ResponseDecision,
  matches: ProductMatch[],
  question: string = "",
): string | null {
  const best = matches[0]?.product;
  const context = createResponseContext(question);

  switch (decision.type) {
    case "clarification": {
      // Engagement ring clarification.
      if (decision.reason === "engagement_preferences_required") {
        const preferredModel = matches.find(
          (match) =>
            match.product.stockStatus === "instock" &&
            normalizeText(match.product.name).includes(
              normalizeText(businessRules.engagement.preferredModel),
            ) &&
            match.product.wooType === "variable",
        )?.product;

        const parts: string[] = [];

        if (preferredModel) {
          parts.push(
            "Za veridbu posebno preporučujemo model Moderna, koji je ponuđen u različitim vrstama drveta.",
          );

          if (preferredModel.productUrl) {
            parts.push(
              `Model možete pogledati ovde: ${preferredModel.productUrl}`,
            );
          }
        } else {
          parts.push(
            "U ponudi imamo različite modele ručno izrađenog prstenja za veridbu.",
          );
        }

        if (businessRules.engagement.askForMaterial) {
          parts.push("Da li imate omiljenu vrstu drveta ili stil prstena?");
        }

        if (businessRules.engagement.askForSize) {
          parts.push("Da li znate potrebnu veličinu prstena?");
        }

        return parts.join(" ");
      }

      // General ring clarification.
      // Respect excluded collections and materials.
      if (
        context.allowsBentwood &&
        context.allowsSteelLine &&
        context.allowsWood
      ) {
        return (
          "U ponudi imamo Bentwood prstenje od prirodnog drveta, " +
          "kao i Steel Line modele koji kombinuju drvo i nerđajući čelik. " +
          "Da li vam se više dopada potpuno drveni prsten " +
          "ili kombinacija drveta i čelika?"
        );
      }

      if (context.allowsBentwood) {
        return (
          "Možemo pogledati Bentwood prstenje od prirodnog drveta. " +
          "Da li imate omiljenu vrstu drveta ili željeni stil prstena?"
        );
      }

      if (context.allowsSteelLine && context.allowsWood) {
        return (
          "Možemo pogledati modele iz Steel Line kolekcije. " +
          "Da li imate omiljenu vrstu drveta ili željeni stil prstena?"
        );
      }

      return (
        "Možete li nam reći nešto više o željenom materijalu " +
        "i izgledu prstena?"
      );
    }

    case "category_recommendation": {
      const collections: string[] = [];

      if (context.allowsBentwood) {
        collections.push("ručno izrađene Bentwood burme");
      }

      if (context.allowsSteelLine && context.allowsWood) {
        collections.push("Steel Line burme sa čeličnom osnovom");
      }

      // No compatible collection.
      if (collections.length === 0) {
        return (
          "Kontaktirajte nas kako bismo proverili mogućnost " +
          "izrade burmi prema vašim željama: " +
          businessRules.urls.contact
        );
      }

      // Avoid recommending an unfiltered category
      // when the customer has explicit exclusions.
      const hasNegativePreferences =
        context.negativePreferences.excludedCollections.length > 0 ||
        context.negativePreferences.excludedMaterials.length > 0 ||
        context.negativePreferences.excludedFeatures.length > 0;

      if (hasNegativePreferences) {
        return (
          `Možemo razmotriti ${collections.join(" ili ")}. ` +
          "Da li imate željeni materijal ili stil burmi?"
        );
      }

      return (
        `U ponudi imamo ${collections.join(", kao i ")}. ` +
        "Pogledajte našu ponudu burmi: " +
        businessRules.urls.weddingBands
      );
    }

    case "contact_required": {
      const parts: string[] = [];

      if (best) {
        parts.push(`Model: ${best.name}.`);

        if (best.productUrl) {
          parts.push(`Proizvod možete pogledati ovde: ${best.productUrl}`);
        }

        if (best.stockStatus === "outofstock") {
          parts.push(
            "Ovaj proizvod trenutno nije označen kao dostupan na stanju.",
          );
        }
      }

      if (decision.reason === "memory_requires_contact") {
        parts.push(businessRules.memory.contactMessage);
      } else {
        parts.push(businessRules.unavailableProducts.contactMessage);
      }

      parts.push(contactLine());

      return parts.join(" ");
    }

    case "custom_order": {
      return businessRules.customOrders.contactMessage + " " + contactLine();
    }

    case "product_recommendation": {
      // Free ring sizer without a matching catalog product.
      if (decision.reason === "free_ring_sizer" && !best) {
        return (
          businessRules.ringSizer.message +
          " Kontaktirajte nas za pomoć pri poručivanju: " +
          businessRules.urls.contact
        );
      }

      return buildProductRecommendationResponse(matches);
    }

    case "informational": {
      return null;
    }

    default: {
      return null;
    }
  }
}
