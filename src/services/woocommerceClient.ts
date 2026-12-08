import "dotenv/config";

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  status: string;

  type?: string;

  price: string;
  regular_price: string;
  sale_price: string;
  stock_status: string;

  description?: string;
  short_description?: string;

  categories: {
    id: number;
    name: string;
    slug: string;
  }[];

  attributes: {
    id: number;
    name: string;
    slug?: string;
    options: string[];
    variation?: boolean;
    visible?: boolean;
    position?: number;
  }[];

  images?: {
    id: number;
    src: string;
    alt: string;
    thumbnail?: string;
  }[];

  variations?: number[];
}

export async function fetchWooProducts(
  page = 1,
  perPage = 20,
  fetchFn: typeof fetch = fetch,
): Promise<WooProduct[]> {
  const storeUrl = process.env.WOOCOMMERCE_URL;
  const consumerKey = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const consumerSecret = process.env.WOOCOMMERCE_CONSUMER_SECRET;

  if (!storeUrl || !consumerKey || !consumerSecret) {
    throw new Error("Missing WooCommerce environment configuration");
  }

  const url = new URL("/wp-json/wc/v3/products", storeUrl);

  if (url.protocol !== "https:") {
    throw new Error("WooCommerce requires HTTPS");
  }

  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("status", "publish");

  const credentials = Buffer.from(`${consumerKey}:${consumerSecret}`).toString(
    "base64",
  );

  const response = await fetchFn(url, {
    method: "GET",
    headers: {
      Authorization: `Basic ${credentials}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`WooCommerce API request failed: HTTP ${response.status}`);
  }

  const products: unknown = await response.json();

  if (!Array.isArray(products)) {
    throw new Error("Unexpected WooCommerce API response");
  }

  return products as WooProduct[];
}
