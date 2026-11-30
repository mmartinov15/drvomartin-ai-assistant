import "dotenv/config";

import { mkdir, writeFile } from "node:fs/promises";
import { fetchWooProducts } from "../services/woocommerceClient.js";
import { mapWooProduct } from "../services/wooProductMapper.js";
import type { WooProduct } from "../services/woocommerceClient.js";

interface AuditWooProduct extends WooProduct {
  type?: string;
  images?: {
    id: number;
    src: string;
    alt: string;
  }[];
  variations?: number[];
  attributes: (WooProduct["attributes"][number] & {
    variation?: boolean;
    visible?: boolean;
  })[];
}

async function auditCatalog() {
  const products: AuditWooProduct[] = [];

  const perPage = 100;
  const maxPages = 20;

  let completed = false;

  console.log("Fetching WooCommerce catalog...");

  for (let page = 1; page <= maxPages; page++) {
    const batch = await fetchWooProducts(page, perPage);

    products.push(...batch);

    console.log(`Page ${page}: ${batch.length} products`);

    if (batch.length < perPage) {
      completed = true;
      break;
    }
  }

  if (!completed) {
    throw new Error("Catalog pagination limit exceeded");
  }

  const categories = new Map<
    string,
    {
      name: string;
      slug: string;
      productCount: number;
    }
  >();

  const attributes = new Map<
    string,
    {
      name: string;
      productCount: number;
      values: Set<string>;
      variationProductCount: number;
    }
  >();

  const rejectedProducts: {
    id: number;
    name: string;
    categories: string[];
  }[] = [];

  const productDetails = products.map((product) => {
    const mapped = mapWooProduct(product);

    if (!mapped) {
      rejectedProducts.push({
        id: product.id,
        name: product.name,
        categories: product.categories.map((c) => c.name),
      });
    }

    for (const category of product.categories) {
      const existing = categories.get(category.slug);

      if (existing) {
        existing.productCount++;
      } else {
        categories.set(category.slug, {
          name: category.name,
          slug: category.slug,
          productCount: 1,
        });
      }
    }

    for (const attribute of product.attributes) {
      const key = attribute.name.toLowerCase().trim();

      const existing = attributes.get(key) ?? {
        name: attribute.name,
        productCount: 0,
        values: new Set<string>(),
        variationProductCount: 0,
      };

      existing.productCount++;

      if (attribute.variation) {
        existing.variationProductCount++;
      }

      for (const option of attribute.options) {
        existing.values.add(option);
      }

      attributes.set(key, existing);
    }

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      type: product.type ?? "unknown",
      categories: product.categories,
      attributes: product.attributes,
      price: product.price,
      regularPrice: product.regular_price,
      salePrice: product.sale_price,
      stockStatus: product.stock_status,
      productUrl: product.permalink,
      images: product.images ?? [],
      variationIds: product.variations ?? [],
      variationCount: product.variations?.length ?? 0,
      currentMapping: mapped
        ? {
            collection: mapped.collection,
            materials: mapped.materials,
            features: mapped.features,
          }
        : null,
    };
  });

  const categorySummary = [...categories.values()].sort(
    (a, b) => b.productCount - a.productCount,
  );

  const attributeSummary = [...attributes.values()]
    .map((attribute) => ({
      name: attribute.name,
      productCount: attribute.productCount,
      variationProductCount: attribute.variationProductCount,
      values: [...attribute.values].sort(),
    }))
    .sort((a, b) => b.productCount - a.productCount);

  const modernaProducts = productDetails.filter((product) =>
    /moderna/i.test(product.name),
  );

  const weddingBands = productDetails.filter((product) =>
    product.categories.some((category) => /burm/i.test(category.name)),
  );

  const report = {
    generatedAt: new Date().toISOString(),

    summary: {
      totalProducts: products.length,
      mappedProducts: products.length - rejectedProducts.length,
      rejectedProducts: rejectedProducts.length,
      simpleProducts: products.filter((p) => p.type === "simple").length,
      variableProducts: products.filter((p) => p.type === "variable").length,
      inStock: products.filter((p) => p.stock_status === "instock").length,
      outOfStock: products.filter((p) => p.stock_status === "outofstock")
        .length,
      onBackorder: products.filter((p) => p.stock_status === "onbackorder")
        .length,
      weddingBands: weddingBands.length,
      modernaProducts: modernaProducts.length,
    },

    categories: categorySummary,
    attributes: attributeSummary,
    modernaProducts,
    weddingBands,
    rejectedProducts,
    products: productDetails,
  };

  await mkdir("reports", { recursive: true });

  await writeFile(
    "reports/woo-catalog-audit.json",
    JSON.stringify(report, null, 2),
    "utf8",
  );

  console.log("\nCATALOG SUMMARY");
  console.table(report.summary);

  console.log("\nCATEGORIES");
  console.table(categorySummary);

  console.log("\nATTRIBUTES");
  console.table(
    attributeSummary.map((attribute) => ({
      name: attribute.name,
      products: attribute.productCount,
      variationProducts: attribute.variationProductCount,
      uniqueValues: attribute.values.length,
    })),
  );

  console.log("\nMODERNA PRODUCTS");
  console.table(
    modernaProducts.map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      stockStatus: product.stockStatus,
    })),
  );

  console.log("\nREJECTED PRODUCTS");
  console.table(rejectedProducts);

  console.log("\nAUDIT COMPLETE");
  console.log("Report: reports/woo-catalog-audit.json");
}

auditCatalog().catch((error) => {
  console.error("Catalog audit failed:", error);
  process.exitCode = 1;
});
