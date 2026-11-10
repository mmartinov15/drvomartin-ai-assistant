
import type {
  CollectionName
} from "../data/productCatalog.js";

export type MappedCollection = CollectionName | "Other";

export function mapWooCollection(
  categories: string[]
): MappedCollection {
  const normalized = categories.map((category) =>
    category
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/đ/g, "dj")
      .trim()
  );

  // Specific Memory categories take priority.
  if (
    normalized.some(
      (category) =>
        category.includes("memory") ||
        category.includes("licnim uspomenama")
    )
  ) {
    return "Memory";
  }

  if (
    normalized.some(
      (category) => category.includes("bentwood")
    )
  ) {
    return "Bentwood";
  }

  if (
    normalized.some(
      (category) => category.includes("steel line")
    )
  ) {
    return "Steel Line";
  }

  return "Other";
}
