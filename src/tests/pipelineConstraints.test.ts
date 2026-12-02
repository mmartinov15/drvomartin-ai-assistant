import assert from "node:assert/strict";

import { processCustomerQuestion } from "../services/pipeline.js";
import { productCatalog } from "../data/productCatalog.js";
import { businessRules } from "../data/businessRules.js";

interface TestCase {
  question: string;
  expectsConflict: boolean;
  expectedCollection?: "Bentwood" | "Steel Line";
  excludedCollection?: "Bentwood" | "Steel Line";
  excludedMemory?: boolean;
}

const cases: TestCase[] = [
  {
    question: "Želim Bentwood prsten sa ametistom.",
    expectsConflict: true,
  },
  {
    question: "Želim Bentwood prsten sa dečjom kosom.",
    expectsConflict: true,
  },
  {
    question: "Želim Steel Line prsten sa maslinom i ametistom.",
    expectsConflict: false,
    expectedCollection: "Steel Line",
  },
  {
    question: "Želim prsten sa ametistom, ali ne Steel Line.",
    expectsConflict: true,
    excludedCollection: "Steel Line",
  },
  {
    question: "Ne želim Steel Line. Želim Bentwood prsten.",
    expectsConflict: false,
    expectedCollection: "Bentwood",
    excludedCollection: "Steel Line",
  },
  {
    question: "Želim Steel Line prsten, ali ne Memory.",
    expectsConflict: false,
    expectedCollection: "Steel Line",
    excludedMemory: true,
  },
  {
    question: "Želim Steel Line prsten sa epoxy smolom.",
    expectsConflict: true,
  },
  {
    question: "Želim prsten sa epoxy smolom i ametistom.",
    expectsConflict: true,
  },
];

let passed = 0;
let failed = 0;

async function runTests(): Promise<void> {
  for (const testCase of cases) {
    try {
      console.log(`\n========== ${testCase.question} ==========`);

      const result = await processCustomerQuestion(testCase.question, {
        catalog: productCatalog,
      });

      console.log("Classification:", result.classification);
      console.log("Reply:", result.reply);

      console.table(
        result.matchedProducts.map((match) => ({
          product: match.product.name,
          collection: match.product.collection,
          score: match.score,
        })),
      );

      assert.equal(result.classification.intent, "product_recommendation");

      assert.ok(result.reply.trim().length > 0);

      if (testCase.expectsConflict) {
        assert.equal(
          result.matchedProducts.length,
          0,
          "Conflicting request must not return products",
        );

        assert.ok(
          result.reply.includes(businessRules.urls.contact),
          "Expected contact link",
        );

        assert.ok(
          result.reply.includes("utvrdili mogućnost izrade"),
          "Expected custom order response",
        );

        assert.ok(
          !result.reply.includes("Preporučujemo model"),
          "Conflicting request must not recommend a product",
        );
      } else {
        assert.ok(
          result.matchedProducts.length > 0,
          "Expected matching products",
        );
      }

      if (testCase.expectedCollection) {
        assert.equal(
          result.classification.collection,
          testCase.expectedCollection,
        );

        assert.ok(
          result.matchedProducts.every(
            (match) => match.product.collection === testCase.expectedCollection,
          ),
          "Unexpected product collection",
        );
      }

      if (testCase.excludedCollection) {
        assert.ok(
          result.matchedProducts.every(
            (match) => match.product.collection !== testCase.excludedCollection,
          ),
          "Excluded collection found in results",
        );
      }

      if (testCase.excludedMemory) {
        assert.ok(
          result.matchedProducts.every(
            (match) =>
              match.product.collection !== "Memory" &&
              !match.product.productFeatures?.includes("memory"),
          ),
          "Memory product found in results",
        );

        assert.ok(
          !result.reply.toLowerCase().includes("memory"),
          "Memory mentioned in customer response",
        );
      }

      console.log(`PASS: ${testCase.question}`);
      passed++;
    } catch (error) {
      console.error(`FAIL: ${testCase.question}`);
      console.error(error);
      failed++;
    }
  }

  console.log("\n========== FINAL RESULTS ==========");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${cases.length}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

runTests().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
