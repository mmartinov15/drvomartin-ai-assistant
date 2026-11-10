
import type { WooProduct } from "./woocommerceClient.js";
import type { CatalogProduct } from "../data/productCatalog.js";
import { mapWooCollection } from "./wooCollectionMapping.js";

export function mapWooProduct(
  product: WooProduct
): CatalogProduct | null {
  const collection = mapWooCollection(
    product.categories.map((category) => category.name)
  );

  // Unknown collections are not recommended yet.
  if (collection === "Other") {
    return null;
  }

  const price =
    product.price.trim() === ""
      ? null
      : Number(product.price);

  if (
    price !== null &&
    (!Number.isFinite(price) || price < 0)
  ) {
    return null;
  }

  const materials = product.attributes
    .filter((attribute) =>
      /materijal|material/i.test(attribute.name)
    )
    .flatMap((attribute) => attribute.options);

  return {
    id: String(product.id),
    name: product.name,
    collection,
    materials,
    features: [],
    price,
    currency: "RSD",
    productUrl: product.permalink || null
  };
}
