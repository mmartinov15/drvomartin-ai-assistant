import type { ResponseDecision } from "../data/responseTypes.js";
import type { ProductMatch } from "./productMatcher.js";

import { businessRules } from "../data/businessRules.js";
import { buildProductRecommendationResponse } from "./productRecommendationResponse.js";
import { normalizeText } from "../utils/normalizeText.js";

export function buildBusinessResponse(
  decision: ResponseDecision,
  matches: ProductMatch[],
): string | null {
  const best = matches[0]?.product;

  switch (decision.type) {
    case "clarification": {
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

      return (
        "U ponudi imamo Bentwood prstenje od prirodnog drveta, " +
        "kao i Steel Line modele koji kombinuju drvo i nerđajući čelik. " +
        "Da li vam se više dopada potpuno drveni prsten " +
        "ili kombinacija drveta i čelika?"
      );
    }

    case "category_recommendation": {
      return (
        "U ponudi imamo ručno izrađene Bentwood burme, " +
        "kao i Steel Line burme sa čeličnom osnovom. " +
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

      parts.push(`Kontaktirajte nas: ${businessRules.urls.contact}`);

      return parts.join(" ");
    }

    case "custom_order": {
      return (
        businessRules.customOrders.contactMessage +
        ` Kontaktirajte nas: ${businessRules.urls.contact}`
      );
    }

    case "product_recommendation": {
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
