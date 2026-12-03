import type { AIResponse } from "../schemas/aiResponse.js";

const COLLECTIONS = ["Memory", "Steel Line", "Bentwood"] as const;

// Phrases that present a collection as the recommended choice.
const RECOMMENDATION_PHRASES = [
  "preporucujemo",
  "preporucujem",
  "predlazemo",
  "predlazem",
  "savetujemo",
  "izaberite",
  "odaberite",
  "najbolji izbor",
  "idealan izbor",
  "odlican izbor",
  "pravi izbor",
  "savrsen izbor",
];

// Up to four words between the phrase and the collection name,
// without crossing a sentence boundary.
const MAX_WORDS_BETWEEN = 4;

function normalize(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function findRecommendation(
  reply: string,
  collectionName: string,
): { recommended: boolean; negated: boolean } {
  const phrases = RECOMMENDATION_PHRASES.join("|");
  const name = collectionName.replace(/\s+/g, "\\s+");

  const pattern = new RegExp(
    `(\\bne\\s+)?\\b(?:${phrases})\\b(?:\\s+[^\\s.!?]+){0,${MAX_WORDS_BETWEEN}}?\\s+${name}\\b`,
    "gu",
  );

  let recommended = false;
  let negated = false;

  for (const match of reply.matchAll(pattern)) {
    if (match[1]) {
      negated = true;
    } else {
      recommended = true;
    }
  }

  return { recommended, negated };
}

export function checkResponseConsistency(response: AIResponse): string[] {
  const issues: string[] = [];
  const reply = normalize(response.reply);

  for (const collection of COLLECTIONS) {
    if (collection === response.collection) {
      continue;
    }

    const { recommended } = findRecommendation(reply, collection.toLowerCase());

    if (recommended) {
      issues.push(
        `Reply recommends ${collection}, ` +
          `but collection is ${response.collection}`,
      );
    }
  }

  return issues;
}
