import assert from "node:assert/strict";

import { processCustomerQuestion } from "../services/pipeline.js";
import { extractRequestConstraints } from "../services/requestConstraints.js";
import { extractNegativePreferences } from "../services/negativePreferences.js";
import { extractRequestedFeatures } from "../services/featureExtractor.js";

import { productCatalog } from "../data/productCatalog.js";
import { businessRules } from "../data/businessRules.js";

import type { Classification } from "../schemas/classification.js";
import type { ProductFeature } from "../data/productCatalog.js";

interface TestCase {
  question: string;
  aiFeatures: ProductFeature[];
  expectedFeatures: ProductFeature[];
  expectedConflict: string | null;
  aiCollection?: Classification["collection"];
  expectedProductId?: string;
}

const cases: TestCase[] = [
  {
    question: "Želim Bentwood prsten sa ametistom.",
    aiFeatures: [],
    expectedFeatures: ["crystal"],
    expectedConflict: "bentwood_with_steel_line_feature",
  },
  {
    question: "Želim Bentwood prsten sa dečjom kosom.",
    aiFeatures: [],
    expectedFeatures: ["memory"],
    expectedConflict: "bentwood_with_steel_line_feature",
  },
  {
    question: "Želim Steel Line prsten sa epoxy smolom.",
    aiFeatures: [],
    expectedFeatures: ["epoxy"],
    expectedConflict: "steel_line_with_bentwood_feature",
  },
  {
    question: "Želim prsten sa ametistom, ali ne Steel Line.",
    aiFeatures: [],
    expectedFeatures: ["crystal"],
    expectedConflict: "required_steel_line_excluded",
  },
  {
    question: "Želim epoxy prsten, ali ne Bentwood.",
    aiFeatures: [],
    expectedFeatures: ["epoxy"],
    expectedConflict: "required_bentwood_excluded",
  },
  {
    question: "Želim prsten sa epoxy smolom i ametistom.",
    aiFeatures: [],
    expectedFeatures: ["epoxy", "crystal"],
    expectedConflict: "incompatible_catalog_features",
  },
  {
    question: "Želim prsten sa ametistom, ali bez gorskog kristala.",
    aiFeatures: [],
    expectedFeatures: ["crystal"],
    expectedConflict: null,
    expectedProductId: "demo-steel-002",
  },
  {
    question: "Želim Steel Line prsten sa maslinom i ametistom.",
    aiFeatures: [],
    expectedFeatures: ["crystal"],
    expectedConflict: null,
    aiCollection: "Bentwood",
    expectedProductId: "demo-steel-002",
  },
  {
    question: "Želim Bentwood prsten bez kristala.",
    aiFeatures: ["crystal"],
    expectedFeatures: [],
    expectedConflict: null,
  },
  {
    question: "Želim Steel Line prsten, ali ne Memory.",
    aiFeatures: ["memory"],
    expectedFeatures: [],
    expectedConflict: null,
    aiCollection: "Memory",
  },
  {
    question: "Želim prsten sa ametistom, ali bez epoxy smole.",
    aiFeatures: ["epoxy"],
    expectedFeatures: ["crystal"],
    expectedConflict: null,
    expectedProductId: "demo-steel-002",
  },
  {
    question: "Želim prsten sa ametistom, ali bez žice.",
    aiFeatures: ["wire"],
    expectedFeatures: ["crystal"],
    expectedConflict: null,
    expectedProductId: "demo-steel-002",
  },
];

async function runTests(): Promise<void> {
  let passed = 0;
  let failed = 0;

  for (const testCase of cases) {
    try {
      console.log(`\n========== ${testCase.question} ==========`);

      const simulatedClassification: Classification = {
        intent: "product_recommendation",
        collection: testCase.aiCollection ?? "Other",
        productType: "ring",
        productFeatures: testCase.aiFeatures,
        purposes: [],
        confidence: 0.9,
      };

      const result = await processCustomerQuestion(testCase.question, {
        catalog: productCatalog,
        classifier: async () => simulatedClassification,
      });

      const constraints = extractRequestConstraints(
        testCase.question,
        result.classification,
      );

      console.log("AI features:", simulatedClassification.productFeatures);

      console.log("Effective features:", result.classification.productFeatures);

      console.log("Conflict reason:", constraints.conflictReason);

      console.log("Reply:", result.reply);

      assert.deepEqual(
        [...result.classification.productFeatures].sort(),
        [...testCase.expectedFeatures].sort(),
        "Incorrect effective features",
      );

      assert.equal(
        constraints.conflictReason,
        testCase.expectedConflict,
        "Incorrect conflict reason",
      );

      assert.equal(
        constraints.hasCollectionConflict,
        testCase.expectedConflict !== null,
      );

      assert.ok(result.reply.trim().length > 0);

      if (testCase.expectedConflict) {
        assert.equal(result.matchedProducts.length, 0);

        assert.ok(result.reply.includes(businessRules.urls.contact));

        assert.ok(result.reply.includes("utvrdili mogućnost izrade"));

        assert.ok(!result.reply.includes("Preporučujemo model"));
      } else {
        assert.ok(
          result.matchedProducts.length > 0,
          "Expected matching products",
        );
      }

      if (testCase.expectedProductId) {
        assert.equal(
          result.matchedProducts[0]?.product.id,
          testCase.expectedProductId,
        );
      }

      passed++;
      console.log(`PASS: ${testCase.question}`);
    } catch (error) {
      failed++;
      console.error(`FAIL: ${testCase.question}`);
      console.error(error);
    }
  }

  // Validate specific crystal exclusion independently.
  try {
    const question = "Želim prsten sa ametistom, ali bez gorskog kristala.";

    const negative = extractNegativePreferences(question);

    assert.deepEqual(negative.excludedMaterials, ["gorski kristal"]);

    assert.ok(!negative.excludedFeatures.includes("crystal"));

    assert.deepEqual(extractRequestedFeatures(question), ["crystal"]);

    passed++;
    console.log("PASS: Specific crystal exclusion");
  } catch (error) {
    failed++;
    console.error("FAIL: Specific crystal exclusion");
    console.error(error);
  }

  console.log("\n========== FINAL RESULTS ==========");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${cases.length + 1}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

runTests().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
