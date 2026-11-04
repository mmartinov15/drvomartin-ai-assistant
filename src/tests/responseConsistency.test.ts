
import type { AIResponse } from "../schemas/aiResponse.js";

export function checkResponseConsistency(
  response: AIResponse
): string[] {
  const issues: string[] = [];

  const collections = [
    "Memory",
    "Steel Line",
    "Bentwood",
  ] as const;

  const reply = response.reply.toLowerCase();

  for (const collection of collections) {
    if (collection === response.collection) {
      continue;
    }

    const name = collection.toLowerCase();

    const explicitlyRecommended =
      reply.includes(`preporučujemo ${name}`) ||
      reply.includes(`predlažemo ${name}`);

    if (explicitlyRecommended) {
      issues.push(
        `Reply recommends ${collection}, ` +
        `but collection is ${response.collection}`
      );
    }
  }

  return issues;
}
