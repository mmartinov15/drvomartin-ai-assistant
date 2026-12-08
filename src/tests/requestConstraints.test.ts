import assert from "node:assert/strict";

import { extractRequestConstraints } from "../services/requestConstraints.js";

import type { Classification } from "../schemas/classification.js";
import type { ProductFeature } from "../data/productCatalog.js";

interface TestCase {
  question: string;
  features: ProductFeature[];
  collection: "Bentwood" | "Steel Line" | null;
  conflict: string | null;
  excluded?: string[];
}

const cases: TestCase[] = [
  {
    question: "Želim Bentwood prsten sa ametistom.",
    features: ["crystal"],
    collection: "Bentwood",
    conflict: "bentwood_with_steel_line_feature",
  },
  {
    question: "Želim Bentwood prsten sa dečjom kosom.",
    features: ["memory"],
    collection: "Bentwood",
    conflict: "bentwood_with_steel_line_feature",
  },
  {
    question: "Želim Steel Line prsten sa ametistom.",
    features: ["crystal"],
    collection: "Steel Line",
    conflict: null,
  },
  {
    question: "Želim prsten sa tirkizom.",
    features: ["crystal"],
    collection: null,
    conflict: null,
  },
  {
    question: "Želim Bentwood prsten sa epoxy smolom.",
    features: ["epoxy"],
    collection: "Bentwood",
    conflict: null,
  },
  {
    question: "Želim Steel Line prsten sa epoxy smolom.",
    features: ["epoxy"],
    collection: "Steel Line",
    conflict: "steel_line_with_bentwood_feature",
  },
  {
    question: "Želim Steel Line prsten, ali ne Memory.",
    features: [],
    collection: "Steel Line",
    conflict: null,
    excluded: ["Memory"],
  },
  {
    question: "Ne želim Steel Line. Želim Bentwood.",
    features: [],
    collection: "Bentwood",
    conflict: null,
    excluded: ["Steel Line"],
  },
  {
    question: "Želim prsten sa ametistom, ali ne Steel Line.",
    features: ["crystal"],
    collection: null,
    conflict: "required_steel_line_excluded",
    excluded: ["Steel Line"],
  },
  {
    question: "Želim epoxy prsten, ali ne Bentwood.",
    features: ["epoxy"],
    collection: null,
    conflict: "required_bentwood_excluded",
    excluded: ["Bentwood"],
  },
  {
    question: "Želim prsten sa epoxy smolom i ametistom.",
    features: ["epoxy", "crystal"],
    collection: null,
    conflict: "incompatible_catalog_features",
  },
  {
    question: "Tražim običan drveni prsten.",
    features: ["standard"],
    collection: null,
    conflict: null,
  },
];

let passed = 0;
let failed = 0;

for (const testCase of cases) {
  try {
    const classification: Classification = {
      intent: "product_recommendation",
      collection: "Other",
      productType: "ring",
      productFeatures: testCase.features,
      purposes: [],
      confidence: 0.9,
    };

    const result = extractRequestConstraints(testCase.question, classification);

    assert.equal(result.explicitCollection, testCase.collection);

    assert.equal(result.conflictReason, testCase.conflict);

    assert.equal(result.hasCollectionConflict, testCase.conflict !== null);

    assert.deepEqual(result.excludedCollections, testCase.excluded ?? []);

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
