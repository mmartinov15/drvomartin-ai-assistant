import type { CollectionName } from "../data/productCatalog.js";

export type MappedCollection = CollectionName | "Other";

export function mapWooCollection(categories: string[]): MappedCollection {
  const normalized = categories.map((category) =>
    category
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/đ/g, "dj")
      .trim(),
  );

  // Memory takes priority over construction type.
  if (
    normalized.some(
      (category) =>
        category.includes("memory") || category.includes("licnim uspomenama"),
    )
  ) {
    return "Memory";
  }

  if (normalized.some((category) => category.includes("bentwood"))) {
    return "Bentwood";
  }

  if (normalized.some((category) => category.includes("steel line"))) {
    return "Steel Line";
  }

  if (
    normalized.some(
      (category) =>
        category.includes("solid wood") ||
        category.includes("punog drveta") ||
        category.includes("puno drvo") ||
        category.includes("masivnog drveta"),
    )
  ) {
    return "Solid Wood";
  }

  return "Other";
}
