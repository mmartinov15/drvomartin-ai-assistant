import type { WooProduct } from "./woocommerceClient.js";
import type { CatalogProduct, ProductPurpose } from "../data/productCatalog.js";
import { materialDictionary } from "../data/materialDictionary.js";

import { mapWooCategories } from "./wooCategoryMapping.js";
import { mapWooAttributes } from "./wooAttributeMapper.js";
import { extractMaterialsFromName } from "./materialExtractor.js";
import { normalizeText } from "../utils/normalizeText.js";

function getValidUrl(value?: string): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== "https:") {
      return null;
    }

    if (!["drvomartin.com", "www.drvomartin.com"].includes(url.hostname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function getProductPurposes(
  mapping: ReturnType<typeof mapWooCategories>,
): ProductPurpose[] {
  const purposes = new Set<ProductPurpose>();

  if (mapping.productType === "ring") {
    purposes.add("personal");
    purposes.add("gift");
    purposes.add("engagement");
  }

  if (mapping.productType === "wedding_bands") {
    purposes.add("wedding");
  }

  if (mapping.productFeatures.includes("memory")) {
    purposes.add("memory");
  }

  return [...purposes];
}

export function mapWooProduct(product: WooProduct): CatalogProduct | null {
  const mapping = mapWooCategories(product.categories, product.name);

  if (mapping.productType === "other") {
    return null;
  }

  const price = product.price.trim() === "" ? null : Number(product.price);

  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    return null;
  }

  const mappedAttributes = mapWooAttributes(product);

  const productName = product.name.split(/\s+[–—]\s+/)[0] ?? product.name;

  const materials = new Set(extractMaterialsFromName(productName));

  const hasSelectableWood = mappedAttributes.attributes.some((attribute) => {
    const name = normalizeText(attribute.name);

    return (
      attribute.isVariation &&
      ["drvo", "vrsta drveta"].includes(name) &&
      attribute.options.length > 1
    );
  });

  if (hasSelectableWood) {
    for (const material of materialDictionary) {
      if (material.type === "wood" && material.name !== "prirodno drvo") {
        materials.delete(material.name);
      }
    }
  }
  // Construction materials.
  if (mapping.collection === "Steel Line") {
    materials.add("nerđajući čelik");
  }

  if (mapping.collection === "Bentwood") {
    materials.add("prirodno drvo");
  }

  // Materials confirmed by product categories.
  if (mapping.productFeatures.includes("epoxy")) {
    materials.add("epoxy smola");
  }

  // Explicit, non-variation material attributes.
  for (const attribute of product.attributes) {
    const name = normalizeText(attribute.name);

    if (
      ["materijal", "material"].includes(name) &&
      attribute.variation !== true
    ) {
      for (const option of attribute.options) {
        for (const material of extractMaterialsFromName(option)) {
          materials.add(material);
        }
      }
    }
  }

  // Genuine crystals are exclusive to Steel Line.
  if (mapping.collection !== "Steel Line") {
    for (const material of materialDictionary) {
      if (material.type === "crystal") {
        materials.delete(material.name);
      }
    }
  }

  const stockStatus = product.stock_status;

  // Temporary compatibility with the existing pipeline.
  const collection = mapping.productFeatures.includes("memory")
    ? "Memory"
    : mapping.collection;

  return {
    id: String(product.id),
    name: product.name,

    collection,
    productType: mapping.productType,
    productFeatures: mapping.productFeatures,
    purposes: getProductPurposes(mapping),

    materials: [...materials],
    features: [...mapping.productFeatures],

    categories: product.categories,

    ...mappedAttributes,

    imageUrl: getValidUrl(product.images?.[0]?.src),

    description: product.short_description || product.description || "",

    ...(product.type ? { wooType: product.type } : {}),

    variationIds: product.variations ?? [],

    price,
    currency: "RSD",
    productUrl: getValidUrl(product.permalink),

    ...(stockStatus === "instock" ||
    stockStatus === "outofstock" ||
    stockStatus === "onbackorder"
      ? { stockStatus }
      : {}),
  };
}
