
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
    const mentioned = reply.includes(
      collection.toLowerCase()
    );

    if (
      mentioned &&
      collection !== response.collection
    ) {
      issues.push(
        `Reply mentions ${collection}, ` +
        `but collection is ${response.collection}`
      );
    }
  }

  return issues;
}
