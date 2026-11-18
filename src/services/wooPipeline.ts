import { fetchWooProducts, type WooProduct } from "./woocommerceClient.js";

import { mapWooProduct } from "./wooProductMapper.js";
import { processCustomerQuestion, type PipelineResult } from "./pipeline.js";

const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedProducts: WooProduct[] | null = null;
let cacheExpiresAt = 0;
let pendingFetch: Promise<WooProduct[]> | null = null;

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


async function getCachedWooProducts(): Promise<WooProduct[]> {
  if (cachedProducts !== null && Date.now() < cacheExpiresAt) {
  console.log("CACHE HIT: Using cached WooCommerce catalog");
  return cachedProducts;
}

 if (pendingFetch !== null) {
  console.log("CACHE PENDING: Reusing active WooCommerce request");
  return pendingFetch;
}

  console.log("CACHE MISS: Fetching WooCommerce catalog");
  pendingFetch = fetchAllWooProducts();

  try {
    const products = await pendingFetch;

    cachedProducts = products;
    cacheExpiresAt = Date.now() + CACHE_TTL_MS;

    return products;
  } finally {
    pendingFetch = null;
  }
}


export async function processWooCustomerQuestion(
  question: string,
): Promise<PipelineResult> {
  // Fetch published WooCommerce products.
  const wooProducts = await getCachedWooProducts();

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
