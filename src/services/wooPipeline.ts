import { fetchWooProducts, type WooProduct } from "./woocommerceClient.js";

import { mapWooProduct } from "./wooProductMapper.js";
import { processCustomerQuestion, type PipelineResult } from "./pipeline.js";
import { createCatalogCache } from "./catalogCache.js";

const CACHE_TTL_MS = 5 * 60 * 1000;



async function fetchAllWooProducts() {
  const perPage = 100;
  const maxPages = 20;
  const allProducts: WooProduct[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const products = await fetchWooProducts(page, perPage);

    allProducts.push(...products);

    if (products.length < perPage) {
      return allProducts;
    }
  }

  throw new Error("WooCommerce catalog exceeded pagination limit");
}

const catalogCache = createCatalogCache(
  fetchAllWooProducts,
  CACHE_TTL_MS,
);


export async function processWooCustomerQuestion(
  question: string,
): Promise<PipelineResult> {

  // Fetch published WooCommerce products.
  const wooProducts = await catalogCache.get();

  // Keep products that belong to supported collections.
  const catalog = wooProducts
    .filter((product) =>
      ["instock", "outofstock"].includes(product.stock_status)
    ).map(mapWooProduct)
    .filter((product) => product !== null);


  if (catalog.length === 0) {
    throw new Error("No available WooCommerce products found");
  }


  // Pass real products to the existing AI pipeline.
  return processCustomerQuestion(question, {
    catalog,
  });
}
