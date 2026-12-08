import { normalizeText } from "../utils/normalizeText.js";
import { extractNegativePreferences } from "./negativePreferences.js";

import type { Classification } from "../schemas/classification.js";

export interface RequestConstraints {
  explicitCollection: "Bentwood" | "Steel Line" | null;
  excludedCollections: string[];
  hasCollectionConflict: boolean;
  conflictReason: string | null;
}

export function extractRequestConstraints(
  question: string,
  classification: Classification,
): RequestConstraints {
  const normalized = normalizeText(question);
  const negative = extractNegativePreferences(question);

  const excludedCollections = new Set(negative.excludedCollections);

  const rejectsBentwood =
    /\b(?:bez|ne zelim|ne bih|necu|ali ne|ne)\s+bentwood\b/u.test(normalized);

  const rejectsSteelLine =
    /\b(?:bez|ne zelim|ne bih|necu|ali ne|ne)\s+steel\s+line\b/u.test(
      normalized,
    );

  if (rejectsBentwood) {
    excludedCollections.add("Bentwood");
  }

  if (rejectsSteelLine) {
    excludedCollections.add("Steel Line");
  }

  const requestsBentwood = /\bbentwood\b/u.test(normalized) && !rejectsBentwood;

  const requestsSteelLine =
    /\bsteel\s+line\b/u.test(normalized) && !rejectsSteelLine;

  let explicitCollection: RequestConstraints["explicitCollection"] = null;

  if (requestsBentwood && !requestsSteelLine) {
    explicitCollection = "Bentwood";
  }

  if (requestsSteelLine && !requestsBentwood) {
    explicitCollection = "Steel Line";
  }

  const activeFeatures = classification.productFeatures.filter(
    (feature) => !negative.excludedFeatures.includes(feature),
  );

  const requiresSteelLine =
    activeFeatures.includes("memory") || activeFeatures.includes("crystal");

  const requiresBentwood =
    activeFeatures.includes("epoxy") ||
    activeFeatures.includes("wire") ||
    activeFeatures.includes("geometry");

  let conflictReason: string | null = null;

  if (explicitCollection === "Bentwood" && requiresSteelLine) {
    conflictReason = "bentwood_with_steel_line_feature";
  } else if (explicitCollection === "Steel Line" && requiresBentwood) {
    conflictReason = "steel_line_with_bentwood_feature";
  } else if (requiresSteelLine && excludedCollections.has("Steel Line")) {
    conflictReason = "required_steel_line_excluded";
  } else if (requiresBentwood && excludedCollections.has("Bentwood")) {
    conflictReason = "required_bentwood_excluded";
  } else if (requiresSteelLine && requiresBentwood) {
    conflictReason = "incompatible_catalog_features";
  }

  return {
    explicitCollection,
    excludedCollections: [...excludedCollections],
    hasCollectionConflict: conflictReason !== null,
    conflictReason,
  };
}
