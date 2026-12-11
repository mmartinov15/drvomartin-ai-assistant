import assert from "node:assert/strict";

import { processCustomerQuestion } from "../services/pipeline.js";
import type { CatalogProduct } from "../data/productCatalog.js";
import type { Classification } from "../schemas/classification.js";

// Regression: a request for a ring with wire ("sa žicom") must return a
// Bentwood wire ring, whatever extra guesses the AI model adds.
// A request without a named wood gets the category link (categoryRouter);
// with a named wood it goes through the product matcher, tested here.

const catalog: CatalogProduct[] = [
  {
    id: "wire-ring",
    name: "Bentwood prsten od oraha sa bakarnom žicom",
    collection: "Bentwood",
    productType: "ring",
    productFeatures: ["wire"],
    purposes: ["personal"],
    materials: ["prirodno drvo", "orah"],
    features: ["wire"],
    price: 5000,
    currency: "RSD",
    productUrl: "https://drvomartin.com/product/wire-ring/",
  },
  {
    id: "steel-ring",
    name: "Steel Line prsten od bresta",
    collection: "Steel Line",
    productType: "ring",
    productFeatures: ["standard"],
    purposes: ["personal"],
    materials: ["nerđajući čelik", "brest"],
    features: ["standard"],
    price: 6000,
    currency: "RSD",
    productUrl: "https://drvomartin.com/product/steel-ring/",
  },
];

const aiGuesses: Array<Partial<Classification>> = [
  { collection: "Bentwood", productFeatures: ["wire"] },
  { collection: "Other", productFeatures: [] },
  { collection: "Steel Line", productFeatures: ["wire"] },
  { collection: "Other", productFeatures: ["standard"] },
];

let passed = 0;
let failed = 0;

for (const guess of aiGuesses) {
  const classifier = async (): Promise<Classification> =>
    ({
      intent: "product_recommendation",
      collection: "Other",
      productType: "ring",
      productFeatures: [],
      purposes: [],
      confidence: 0.9,
      ...guess,
    }) as Classification;

  const name = `AI guess ${JSON.stringify(guess)}`;

  try {
    const result = await processCustomerQuestion("Tražim prsten od oraha sa žicom.", {
      classifier,
      catalog,
    });

    assert.ok(
      result.reply.includes("https://drvomartin.com/product/wire-ring/"),
      `Expected the wire ring, got: ${result.reply}`,
    );

    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${name}`);
    console.error(error);
  }
}

console.log("\n========== FINAL RESULTS ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
