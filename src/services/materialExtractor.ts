import {
  materialDictionary,
  type MaterialType,
} from "../data/materialDictionary.js";

import { normalizeText } from "../utils/normalizeText.js";

export interface ExtractedMaterial {
  name: string;
  type: MaterialType;
  matchedAlias: string;
}

interface MaterialMatch extends ExtractedMaterial {
  start: number;
  end: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractMaterials(text: string): ExtractedMaterial[] {
  const normalized = normalizeText(text);
  const candidates: MaterialMatch[] = [];

  for (const material of materialDictionary) {
    const aliases = new Set(
      [material.name, ...material.aliases].map(normalizeText),
    );

    for (const alias of aliases) {
      if (!alias) continue;

      const pattern = new RegExp(
        `(?<![\\p{L}\\p{N}])${escapeRegex(alias)}(?![\\p{L}\\p{N}])`,
        "gu",
      );

      for (const match of normalized.matchAll(pattern)) {
        const start = match.index;

        candidates.push({
          name: material.name,
          type: material.type,
          matchedAlias: alias,
          start,
          end: start + alias.length,
        });
      }
    }
  }

  // Longer and more specific aliases have priority.
  candidates.sort(
    (a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start,
  );

  const accepted: MaterialMatch[] = [];

  for (const candidate of candidates) {
    const overlaps = accepted.some(
      (existing) =>
        candidate.start < existing.end && candidate.end > existing.start,
    );

    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  const unique = new Map<string, ExtractedMaterial>();

  for (const match of accepted) {
    if (!unique.has(match.name)) {
      unique.set(match.name, {
        name: match.name,
        type: match.type,
        matchedAlias: match.matchedAlias,
      });
    }
  }

  return [...unique.values()];
}

export function extractMaterialsFromName(productName: string): string[] {
  return extractMaterials(productName).map((material) => material.name);
}
