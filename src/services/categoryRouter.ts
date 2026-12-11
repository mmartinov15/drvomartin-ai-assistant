import { businessRules } from "../data/businessRules.js";
import { normalizeText } from "../utils/normalizeText.js";
import { extractMaterials } from "./materialExtractor.js";
import { extractRequestedFeatures } from "./featureExtractor.js";
import { extractNegativePreferences } from "./negativePreferences.js";

export type CategoryRoute =
  | "engagement"
  | "wire"
  | "epoxy"
  | "geometry"
  | "steel_line"
  | "bentwood";

export interface CategoryAnswer {
  route: CategoryRoute;
  collection: "Bentwood" | "Steel Line";
  productType: "ring" | "wedding_bands";
  answer: string;
}

const ENGAGEMENT = /\b(verenic\w*|veridb\w*|prosidb\w*|zaruc\w*)/u;
const BANDS = /\bburm\w*/u;
const STEEL = /\b(celik\w*|celicn\w*|metal\w*|nerdjaj\w*|steel line)\b/u;
const WOOD_ONLY = /\b(drven\w*|drvo|drveta|bentwood)\b/u;

const ASK_WOOD =
  "Ako imate omiljenu vrstu drveta, recite mi pa ću vam predložiti konkretan model.";

/**
 * Answers broad requests ("ring with wire", "steel and wood", "engagement
 * ring") with the right shop category, without calling the AI model.
 * Requests that name a specific wood go to the product matcher instead.
 */
export function matchCategoryRequest(question: string): CategoryAnswer | null {
  const normalized = normalizeText(question);
  const { urls } = businessRules;

  const namesSpecificWood = extractMaterials(question).some(
    (material) => material.type === "wood" && material.name !== "prirodno drvo",
  );

  if (namesSpecificWood) {
    return null;
  }

  const features = extractRequestedFeatures(question);

  // Crystal and Memory requests have their own flow.
  if (features.includes("crystal") || features.includes("memory")) {
    return null;
  }

  const negative = extractNegativePreferences(question);

  // A named or rejected collection together with a feature can be a
  // conflict ("Steel Line with epoxy"); the full pipeline handles that.
  const namesCollection = /\b(bentwood|steel line)\b/u.test(normalized);
  const hasFeature = features.some((f) => f !== "standard");

  // Requests with "bez"/"ne" need the full exclusion logic.
  const hasNegation = /\b(bez|ne)\b/u.test(normalized);

  if (
    hasNegation ||
    negative.excludedCollections.length > 0 ||
    (namesCollection && hasFeature)
  ) {
    return null;
  }
  const bands = BANDS.test(normalized);
  const productType = bands ? "wedding_bands" : "ring";

  if (ENGAGEMENT.test(normalized) && features.every((f) => f === "standard")) {
    return {
      route: "engagement",
      collection: "Bentwood",
      productType: "ring",
      answer:
        "Za veridbu najčešće preporučujemo model Moderna, prsten od drveta sa epoxy smolom: " +
        `${urls.engagementModel} ` +
        `Ako volite upečatljiviji oblik, pogledajte i geometrijske modele: ${urls.geometry} ` +
        "Da li znate veličinu prstena? Ako niste sigurni, možete poručiti naš besplatan merač veličine.",
    };
  }

  if (features.includes("wire")) {
    return {
      route: "wire",
      collection: "Bentwood",
      productType,
      answer: bands
        ? `Bentwood burme sa žicom pogledajte ovde: ${urls.wireBands} ${ASK_WOOD}`
        : `Bentwood prstenje sa žicom pogledajte ovde: ${urls.wireRings} ${ASK_WOOD}`,
    };
  }

  if (features.includes("epoxy")) {
    return {
      route: "epoxy",
      collection: "Bentwood",
      productType,
      answer: bands
        ? `Bentwood burme sa epoxy smolom pogledajte ovde: ${urls.epoxyBands} ${ASK_WOOD}`
        : `Bentwood prstenje sa epoxy smolom pogledajte ovde: ${urls.epoxyRings} ${ASK_WOOD}`,
    };
  }

  if (features.includes("geometry")) {
    return {
      route: "geometry",
      collection: "Bentwood",
      productType: "ring",
      answer: `Geometrijske modele prstenja pogledajte ovde: ${urls.geometry} ${ASK_WOOD}`,
    };
  }

  if (STEEL.test(normalized)) {
    return {
      route: "steel_line",
      collection: "Steel Line",
      productType,
      answer: bands
        ? `Burme koje spajaju čelik i drvo su u Steel Line kolekciji: ${urls.steelBands} ${ASK_WOOD}`
        : `Prstenje koje spaja nerđajući čelik i drvo je u Steel Line kolekciji: ${urls.steelRings} ${ASK_WOOD}`,
    };
  }

  if (WOOD_ONLY.test(normalized) && normalized.split(" ").length <= 6) {
    return {
      route: "bentwood",
      collection: "Bentwood",
      productType,
      answer: bands
        ? `Burme u potpunosti od drveta su u Bentwood kolekciji: ${urls.bentwoodBands} ${ASK_WOOD}`
        : `Prstenje u potpunosti od drveta je u Bentwood kolekciji: ${urls.bentwoodRings} ${ASK_WOOD}`,
    };
  }

  return null;
}
