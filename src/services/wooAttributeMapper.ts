import type { WooProduct } from "./woocommerceClient.js";
import type { CatalogAttribute } from "../data/productCatalog.js";
import { normalizeText } from "../utils/normalizeText.js";

export interface MappedWooAttributes {
  attributes: CatalogAttribute[];
  woodTypes: string[];
  innerWoodTypes: string[];
  deluxeWoodTypes: string[];
  sizeOptions: string[];
  wireOptions: string[];
  finishOptions: string[];
  resinColors: string[];
  edgeOptions: string[];
  weddingBandOptions: string[];
}

function uniqueOptions(values: string[]): string[] {
  const unique = new Map<string, string>();

  for (const value of values) {
    const cleaned = value.trim();
    const key = normalizeText(cleaned);

    if (key && !unique.has(key)) {
      unique.set(key, cleaned);
    }
  }

  return [...unique.values()];
}

function normalizeAttributeName(value: string): string {
  return normalizeText(value)
    .replace(/^pa[_-]/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

export function mapWooAttributes(product: WooProduct): MappedWooAttributes {
  const result: MappedWooAttributes = {
    attributes: [],
    woodTypes: [],
    innerWoodTypes: [],
    deluxeWoodTypes: [],
    sizeOptions: [],
    wireOptions: [],
    finishOptions: [],
    resinColors: [],
    edgeOptions: [],
    weddingBandOptions: [],
  };

  for (const attribute of product.attributes) {
    const name = normalizeAttributeName(attribute.name);
    const options = uniqueOptions(attribute.options);

    result.attributes.push({
      name: attribute.name,
      ...(attribute.slug ? { slug: attribute.slug } : {}),
      options,
      isVariation:
        product.type === "variable" &&
        attribute.variation === true &&
        (product.variations?.length ?? 0) > 0,
    });

    switch (name) {
      case "drvo":
      case "vrsta drveta":
        result.woodTypes.push(...options);
        break;

      case "unutrasnje drvo":
        result.innerWoodTypes.push(...options);
        break;

      case "drvo deluxe":
        result.deluxeWoodTypes.push(...options);
        break;

      case "velicina":
      case "velicine":
        result.sizeOptions.push(...options);
        break;

      case "zica":
        result.wireOptions.push(...options);
        break;

      case "zavrsni premaz":
        result.finishOptions.push(...options);
        break;

      case "boja smole":
        result.resinColors.push(...options);
        break;

      case "ivica":
        result.edgeOptions.push(...options);
        break;

      case "za burme":
        result.weddingBandOptions.push(...options);
        break;
    }
  }

  return {
    attributes: result.attributes,
    woodTypes: uniqueOptions(result.woodTypes),
    innerWoodTypes: uniqueOptions(result.innerWoodTypes),
    deluxeWoodTypes: uniqueOptions(result.deluxeWoodTypes),
    sizeOptions: uniqueOptions(result.sizeOptions),
    wireOptions: uniqueOptions(result.wireOptions),
    finishOptions: uniqueOptions(result.finishOptions),
    resinColors: uniqueOptions(result.resinColors),
    edgeOptions: uniqueOptions(result.edgeOptions),
    weddingBandOptions: uniqueOptions(result.weddingBandOptions),
  };
}
