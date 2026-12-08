import { extractNegativePreferences } from "./negativePreferences.js";
import { extractRequestedFeatures } from "./featureExtractor.js";
import { extractMaterials } from "./materialExtractor.js";
import { normalizeText } from "../utils/normalizeText.js";

export function detectCollection(question: string): string | null {
  const normalized = question.toLowerCase().normalize("NFC");

  const memoryPatterns = [
    /\bdlak\w*/u,
    /\bkos(?:a|e|i|u|om)\b/u,
    /\bpes(?:ak|ka|ku|kom)\b/u,
    /\bperj\w*/u,
    /\buspomen\w*/u,
  ];

  const isMemory = memoryPatterns.some((pattern) => pattern.test(normalized));

  if (isMemory) {
    return "Memory";
  }

  return null;
}

export function rejectsMemory(question: string): boolean {
  const preferences = extractNegativePreferences(question);

  // Explicit rejection of the entire Memory feature.
  if (
    preferences.excludedFeatures.includes("memory") ||
    preferences.excludedCollections.includes("Memory")
  ) {
    return true;
  }

  // Preserve Memory when another Memory material
  // is explicitly requested.
  const requestedFeatures = extractRequestedFeatures(question);

  if (requestedFeatures.includes("memory")) {
    return false;
  }

  // Check whether a specific Memory material was rejected.
  const materials = extractMaterials(question);

  const hasExcludedMemoryMaterial = materials.some(
    (material) =>
      material.type === "memory" &&
      preferences.excludedMaterials.includes(material.name),
  );

  if (hasExcludedMemoryMaterial) {
    return true;
  }

  // Preserve legacy rejection behavior for generic
  // hair references not recognized by the dictionary.
  const normalized = normalizeText(question);

  return /\b(?:ne zelim|ne bih|necu)\s+(?:\w+\s+){0,5}(?:dlak\w*|kos(?:a|e|i|u|om))\b/u.test(
    normalized,
  );
}
