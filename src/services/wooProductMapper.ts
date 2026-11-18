import type { WooProduct } from "./woocommerceClient.js";
import type { CatalogProduct } from "../data/productCatalog.js";
import { mapWooCollection } from "./wooCollectionMapping.js";
import { extractMaterialsFromName } from "./materialExtractor.js";


function getValidProductUrl(permalink: string): string | null {
  try {
    const url = new URL(permalink);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}


export function mapWooProduct(product: WooProduct): CatalogProduct | null {
  const collection = mapWooCollection(
    product.categories.map((category) => category.name),
  );

  // Unknown collections are not recommended yet.
  if (collection === "Other") {
    return null;
  }

  const price = product.price.trim() === "" ? null : Number(product.price);

  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    return null;
  }

  const attributeMaterials = product.attributes
    .filter((attribute) => /materijal|material/i.test(attribute.name))
    .flatMap((attribute) => attribute.options);

  const nameMaterials = extractMaterialsFromName(product.name);

  const materials = [...new Set([...attributeMaterials, ...nameMaterials])];

  return {
    id: String(product.id),
    name: product.name,
    collection,
    materials,
    features: [],
    price,
    currency: "RSD",
    productUrl: getValidProductUrl(product.permalink),
    stockStatus: product.stock_status as
      | "instock"
      | "outofstock"
      | "onbackorder",
  };
}
