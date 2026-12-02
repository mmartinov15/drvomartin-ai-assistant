import assert from "node:assert/strict";
import { processCustomerQuestion } from "../services/pipeline.js";
import { productCatalog, type CatalogProduct } from "../data/productCatalog.js";
import type { Classification } from "../schemas/classification.js";

interface PipelineTestCase {
  question: string;
  expectedCollections: Classification["collection"][];
  expectedIntent: Classification["intent"];
  expectedFeatures?: Classification["productFeatures"];
  excludedFeatures?: Classification["productFeatures"];
}

const testCases: PipelineTestCase[] = [
  {
    question: "Želim prsten sa dlakom svog psa.",
    expectedCollections: ["Steel Line"],
    expectedIntent: "product_recommendation",
    expectedFeatures: ["memory"],
  },
  {
    question: "Tražim prsten od čelika i drveta.",
    expectedCollections: ["Steel Line"],
    expectedIntent: "product_recommendation",
  },
  {
    question: "Želim prsten od savijenog drveta.",
    expectedCollections: ["Bentwood"],
    expectedIntent: "product_recommendation",
  },
  {
    question: "Ne želim prsten sa dlakom psa. Tražim običan drveni prsten.",
    expectedCollections: ["Other", "Bentwood"],
    expectedIntent: "product_recommendation",
    excludedFeatures: ["memory"],
  },
];

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function runCase(name: string, test: () => Promise<void>) {
    console.log(`\n========== ${name} ==========`);

    try {
      await test();

      passed++;
      console.log("PASS:", name);
    } catch (error) {
      failed++;
      console.error("FAIL:", name);
      console.error(error);
    }
  }

  // 1–4. Classification and response tests.
  for (const testCase of testCases) {
    await runCase(testCase.question, async () => {
      const result = await processCustomerQuestion(testCase.question);

      console.log("Classification:", result.classification);
      console.log("Reply:", result.reply);

      console.table(
        result.matchedProducts.map((match) => ({
          product: match.product.name,
          score: match.score,
          matchedTerms: match.matchedTerms.join(", "),
        })),
      );

      assert.ok(
        testCase.expectedCollections.includes(result.classification.collection),
        `Expected collection: ${testCase.expectedCollections.join(" or ")}`,
      );

      assert.equal(result.classification.intent, testCase.expectedIntent);

      assert.ok(result.reply.trim().length > 0, "Response must not be empty");

      for (const feature of testCase.expectedFeatures ?? []) {
        assert.ok(
          result.classification.productFeatures.includes(feature),
          `Missing expected feature: ${feature}`,
        );
      }

      for (const feature of testCase.excludedFeatures ?? []) {
        assert.ok(
          !result.classification.productFeatures.includes(feature),
          `Excluded feature returned: ${feature}`,
        );

        assert.ok(
          result.matchedProducts.every(
            (match) => !match.product.productFeatures?.includes(feature),
          ),
          `Product contains excluded feature: ${feature}`,
        );
      }

      if (testCase.excludedFeatures?.includes("memory")) {
        assert.ok(
          !/\bmemory\b/iu.test(result.reply),
          "Response mentions rejected Memory models",
        );
      }
    });
  }

  // 5. Catalog matching.
  await runCase("Pipeline catalog matching", async () => {
    const result = await processCustomerQuestion(
      "Tražim Steel Line prsten od čelika, masline i ametista.",
    );

    console.log("Classification:", result.classification);
    console.log("Reply:", result.reply);

    console.table(
      result.matchedProducts.map((match) => ({
        product: match.product.name,
        score: match.score,
        matchedTerms: match.matchedTerms.join(", "),
      })),
    );

    assert.equal(result.classification.collection, "Steel Line");

    assert.ok(
      result.matchedProducts.length > 0,
      "Expected at least one matching product",
    );

    const bestProduct = result.matchedProducts[0];

    assert.equal(
      bestProduct?.product.id,
      "demo-steel-002",
      "Incorrect best matching product",
    );

    assert.ok(
      ["nerđajući čelik", "maslina", "ametist"].every((material) =>
        bestProduct?.matchedTerms.includes(material),
      ),
      "Not all requested materials matched",
    );
  });

  // 6. Memory rejection filtering.
  await runCase("Memory rejection filtering", async () => {
    const result = await processCustomerQuestion(
      "Ne želim prsten sa dlakom psa. Tražim običan drveni prsten.",
    );

    console.log("Classification:", result.classification);

    assert.ok(
      result.matchedProducts.length > 0,
      "Expected non-Memory product recommendations",
    );

    assert.ok(
      result.matchedProducts.every(
        (match) =>
          match.product.collection !== "Memory" &&
          !match.product.productFeatures?.includes("memory"),
      ),
      "Memory product recommended despite rejection",
    );
  });

  // 7. Specific material exclusion.
  await runCase("Specific material exclusion", async () => {
    const childHairProduct: CatalogProduct = {
      id: "test-memory-child-hair",
      name: "Memory prsten sa dečjom kosom",
      collection: "Steel Line",
      productType: "ring",
      productFeatures: ["memory"],
      purposes: ["memory", "personal", "gift"],
      materials: ["nerđajući čelik", "dečja kosa"],
      features: ["personalizacija"],
      price: 7000,
      currency: "RSD",
      productUrl: null,
      stockStatus: "instock",
    };

    const result = await processCustomerQuestion(
      "Želim Memory prsten sa dečjom kosom, ali bez dlake ljubimca.",
      {
        catalog: [...productCatalog, childHairProduct],
      },
    );

    console.log("Classification:", result.classification);
    console.log("Reply:", result.reply);

    console.table(
      result.matchedProducts.map((match) => ({
        product: match.product.name,
        score: match.score,
        matchedTerms: match.matchedTerms.join(", "),
      })),
    );

    assert.ok(
      result.classification.productFeatures.includes("memory"),
      "Memory feature must remain active",
    );

    assert.ok(
      result.matchedProducts.length > 0,
      "Expected a Memory product without pet hair",
    );

    assert.equal(
      result.matchedProducts[0]?.product.id,
      "test-memory-child-hair",
      "Incorrect Memory product selected",
    );

    assert.ok(
      result.matchedProducts.every(
        (match) => !match.product.materials.includes("dlaka ljubimca"),
      ),
      "Product with excluded material was returned",
    );
  });

  // 8. No-match response safety.
  await runCase("No-match response safety", async () => {
    const result = await processCustomerQuestion(
      "Želim prsten sa dečjom kosom.",
      { catalog: [] },
    );

    console.log("Classification:", result.classification);
    console.log("Reply:", result.reply);

    assert.equal(
      result.matchedProducts.length,
      0,
      "Expected no matching products",
    );

    assert.ok(
      result.reply.includes("Memory"),
      "Expected Memory-specific response",
    );

    assert.ok(
      result.reply.includes("https://drvomartin.com/kontaktirajte-nas/"),
      "Expected contact link",
    );

    assert.ok(
      result.reply.includes("potrebno je da nas kontaktirate"),
      "Expected mandatory contact message",
    );

    assert.ok(
      !result.reply.includes("7.000 RSD"),
      "Response must not contain an unverified price",
    );

    assert.ok(
      !result.reply.includes("demo-"),
      "Response must not expose internal product IDs",
    );
  });

  // Final results.
  console.log("\n========== FINAL RESULTS ==========");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Results: ${passed}/${passed + failed}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

runTests().catch((error: unknown) => {
  console.error("Unexpected test error:", error);
  process.exitCode = 1;
});
