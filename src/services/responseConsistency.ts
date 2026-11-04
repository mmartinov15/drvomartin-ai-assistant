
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

const reply = response.reply
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

  
  for (const collection of collections) {
    if (collection === response.collection) {
      continue;
    }

    const name = collection.toLowerCase();

    const explicitlyRecommended =
      reply.includes(`preporu\u010dujemo ${name}`) ||
      reply.includes(`predla\u017eemo ${name}`);

    const explicitlyRejected =
      reply.includes(`ne preporu\u010dujemo ${name}`) ||
      reply.includes(`ne predla\u017eemo ${name}`);

    if (explicitlyRecommended && !explicitlyRejected) {
      issues.push(
        `Reply recommends ${collection}, ` +
        `but collection is ${response.collection}`
      );
    }
  }

  return issues;
}
