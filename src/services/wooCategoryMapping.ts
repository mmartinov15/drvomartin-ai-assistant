import type {
  CollectionName,
  ProductType,
  ProductFeature,
} from "../data/productCatalog.js";

export interface CategoryMapping {
  collection: CollectionName;
  productType: ProductType;
  productFeatures: ProductFeature[];
}

interface CategoryRule {
  collection?: CollectionName;
  productType?: ProductType;
  feature?: ProductFeature;
}

const categoryRules: Record<string, CategoryRule> = {
  prstenje: {
    productType: "ring",
  },

  burme: {
    productType: "wedding_bands",
  },

  "bentwood-prstenje": {
    collection: "Bentwood",
    productType: "ring",
  },

  "bentwood-epoxy": {
    collection: "Bentwood",
    productType: "ring",
    feature: "epoxy",
  },

  "bentwood-sa-zicom": {
    collection: "Bentwood",
    productType: "ring",
    feature: "wire",
  },

  geometrija: {
    collection: "Bentwood",
    productType: "ring",
    feature: "geometry",
  },

  "steel-line-prstenje-sa-drvetom": {
    collection: "Steel Line",
    productType: "ring",
  },

  "steel-line-prstenje-sa-licnim-uspomenama": {
    collection: "Steel Line",
    productType: "ring",
    feature: "memory",
  },

  "prstenje-sa-poludragim-kamenjem": {
    collection: "Steel Line",
    productType: "ring",
    feature: "crystal",
  },

  "bentwood-burme": {
    collection: "Bentwood",
    productType: "wedding_bands",
  },

  "bentwood-epoxy-burme": {
    collection: "Bentwood",
    productType: "wedding_bands",
    feature: "epoxy",
  },

  "bentwood-sa-zicom-burme": {
    collection: "Bentwood",
    productType: "wedding_bands",
    feature: "wire",
  },

  "metal-i-drvo-burme": {
    collection: "Steel Line",
    productType: "wedding_bands",
  },

  "steel-line-burme-sa-kristalima-i-poludragim-kamenjem": {
    collection: "Steel Line",
    productType: "wedding_bands",
    feature: "crystal",
  },

  "steel-line-burme-sa-licnim-uspomenama": {
    collection: "Steel Line",
    productType: "wedding_bands",
    feature: "memory",
  },

  "kutijice-za-prstenje": {
    collection: "Other",
    productType: "ring_box",
  },
};

const geometryModelNames = [
  "oblutak",
  "oblutak 2",
  "piramida",
  "piramida 2",
  "kocka",
  "geometrijska elegancija",
];

function isGeometryModel(productName: string): boolean {
  const normalized = normalize(productName);

  return geometryModelNames.some((model) => {
    const pattern = new RegExp(`(?:^|[^a-z0-9])${model}(?![a-z0-9])`, "u");

    return pattern.test(normalized);
  });
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "dj")
    .trim();
}

export function mapWooCategories(
  categories: { name: string; slug: string }[],
  productName = "",
): CategoryMapping {
  const normalizedName = normalize(productName);

  const rules = categories
    .map((category) => categoryRules[category.slug])
    .filter((rule): rule is CategoryRule => Boolean(rule));

  const productFeatures = new Set<ProductFeature>();

  for (const rule of rules) {
    if (rule.feature) {
      productFeatures.add(rule.feature);
    }
  }

  if (/\bmerac\b/.test(normalizedName)) {
    return {
      collection: "Other",
      productType: "ring_sizer",
      productFeatures: [],
    };
  }

  if (rules.some((rule) => rule.productType === "ring_box")) {
    return {
      collection: "Other",
      productType: "ring_box",
      productFeatures: [],
    };
  }

  let productType: ProductType = "other";

  if (rules.some((rule) => rule.productType === "wedding_bands")) {
    productType = "wedding_bands";
  } else if (rules.some((rule) => rule.productType === "ring")) {
    productType = "ring";
  }

  let collection: CollectionName = "Other";

  if (rules.some((rule) => rule.collection === "Steel Line")) {
    collection = "Steel Line";
  } else if (
    rules.some((rule) => rule.collection === "Bentwood") ||
    productType === "ring" ||
    productType === "wedding_bands"
  ) {
    collection = "Bentwood";
  }

  if (
    collection === "Bentwood" &&
    productType === "ring" &&
    isGeometryModel(productName)
  ) {
    productFeatures.add("geometry");
  }

  if (productFeatures.size === 0 && collection !== "Other") {
    productFeatures.add("standard");
  }

  return {
    collection,
    productType,
    productFeatures: [...productFeatures],
  };
}
