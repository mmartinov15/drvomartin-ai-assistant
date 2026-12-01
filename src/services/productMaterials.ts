import type { CatalogProduct } from "../data/productCatalog.js";
import { materialDictionary } from "../data/materialDictionary.js";
import { extractMaterialsFromName } from "./materialExtractor.js";
import { normalizeText } from "../utils/normalizeText.js";

export interface ProductMaterials {
  fixed: string[];
  selectable: string[];
  searchable: string[];
}

const selectableAttributeNames = new Set([
  "drvo",
  "vrsta drveta",
  "unutrasnje drvo",
  "drvo deluxe",
  "zica",
]);

function normalizeAttributeName(name: string): string {
  return normalizeText(name)
    .replace(/^pa[_-]/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

function isWood(material: string): boolean {
  return materialDictionary.some(
    (definition) => definition.name === material && definition.type === "wood",
  );
}

export function getProductMaterials(product: CatalogProduct): ProductMaterials {
  const fixed = new Set(product.materials);
  const selectable = new Set<string>();

  for (const attribute of product.attributes ?? []) {
    const name = normalizeAttributeName(attribute.name);

    if (!attribute.isVariation) {
      continue;
    }

    if (!selectableAttributeNames.has(name)) {
      continue;
    }

    for (const option of attribute.options) {
      const normalizedOption = normalizeText(option);

      if (/^(?:ne|bez|none|no)(?:\s|$)/u.test(normalizedOption)) {
        continue;
      }

      for (const material of extractMaterialsFromName(option)) {
        if (
          name === "zica" &&
          !materialDictionary.some(
            (definition) =>
              definition.name === material && definition.type === "metal",
          )
        ) {
          continue;
        }

        if (name !== "zica" && !isWood(material)) {
          continue;
        }

        selectable.add(material);
      }
    }
  }

  const searchable = new Set([...fixed, ...selectable]);

  if ([...searchable].some(isWood)) {
    searchable.add("prirodno drvo");
  }

  return {
    fixed: [...fixed],
    selectable: [...selectable],
    searchable: [...searchable],
  };
}
