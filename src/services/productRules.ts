import { extractNegativePreferences } from "./negativePreferences.js";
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

  if (preferences.excludedFeatures.includes("memory")) {
    return true;
  }

  const normalized = normalizeText(question);

  const positiveMemoryRequest =
    /\b(?:zelim|trazim|hocu)\s+memory\b/u.test(normalized) ||
    /\b(?:zelim|trazim|hocu)\b[^.!?]*?\bsa\s+(?:decjom\s+)?kosom\b/u.test(
      normalized,
    );

  if (positiveMemoryRequest) {
    return false;
  }

  return /\b(?:ne zelim|ne bih|necu)\s+(?:\w+\s+){0,5}(?:dlak\w*|kos(?:a|e|i|u|om))\b/u.test(
    normalized,
  );
}
