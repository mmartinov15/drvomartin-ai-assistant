import assert from "node:assert/strict";

import { extractRequestedFeatures } from "../services/featureExtractor.js";

import type { ProductFeature } from "../data/productCatalog.js";

interface TestCase {
  question: string;
  expected: ProductFeature[];
}

const cases: TestCase[] = [
  {
    question: "Želim Bentwood prsten sa ametistom.",
    expected: ["crystal"],
  },
  {
    question: "Želim prsten sa tirkizom.",
    expected: ["crystal"],
  },
  {
    question: "Želim prsten sa tigrovim okom.",
    expected: ["crystal"],
  },
  {
    question: "Želim prsten sa gorskim kristalom.",
    expected: ["crystal"],
  },
  {
    question: "Želim prsten sa poludragim kamenjem.",
    expected: ["crystal"],
  },
  {
    question: "Želim Bentwood prsten sa dečjom kosom.",
    expected: ["memory"],
  },
  {
    question: "Želim prsten sa dlakom svog psa.",
    expected: ["memory"],
  },
  {
    question: "Želim prsten sa peskom.",
    expected: ["memory"],
  },
  {
    question: "Želim Memory prsten.",
    expected: ["memory"],
  },
  {
    question: "Želim prsten sa ličnim uspomenama.",
    expected: ["memory"],
  },
  {
    question: "Želim prsten sa epoxy smolom.",
    expected: ["epoxy"],
  },
  {
    question: "Želim prsten sa bakarnom žicom.",
    expected: ["wire"],
  },
  {
    question: "Želim prsten geometrijskog oblika.",
    expected: ["geometry"],
  },
  {
    question: "Želim prsten sa epoxy smolom i ametistom.",
    expected: ["epoxy", "crystal"],
  },
  {
    question: "Želim prsten bez ametista.",
    expected: [],
  },
  {
    question: "Želim prsten bez gorskog kristala.",
    expected: [],
  },
  {
    question: "Želim prsten sa tirkizom, ali bez ametista.",
    expected: ["crystal"],
  },
  {
    question: "Želim Memory sa dečjom kosom, ali bez dlake ljubimca.",
    expected: ["memory"],
  },
  {
    question: "Ne želim Memory prsten.",
    expected: [],
  },
  {
    question: "Želim prsten bez epoxy smole.",
    expected: [],
  },
  {
    question: "Želim prsten bez žice.",
    expected: [],
  },
  {
    question: "Želim prsten bez kristala.",
    expected: [],
  },
  {
    question: "Želim običan drveni prsten.",
    expected: [],
  },
  {
    question: "Želim prsten od oraha i masline.",
    expected: [],
  },
  {
    question: "Želim prsten od čelika i drveta.",
    expected: [],
  },
  {
    question: "Želim prsten sa ametistom i bez epoxy smole.",
    expected: ["crystal"],
  },
  {
    question: "Ne želim prsten sa dlakom psa.",
    expected: [],
  },
  {
    question: "Ne želim ametist. Želim tirkiz.",
    expected: ["crystal"],
  },
  {
    question: "Želim prsten bez ličnih uspomena.",
    expected: [],
  },
  {
    question: "",
    expected: [],
  },
];

let passed = 0;
let failed = 0;

for (const testCase of cases) {
  try {
    const result = extractRequestedFeatures(testCase.question);

    assert.deepEqual([...result].sort(), [...testCase.expected].sort());

    passed++;
    console.log(`PASS: ${testCase.question || "Empty question"}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${testCase.question}`);
    console.error(error);
  }
}

console.log("\n========== FINAL RESULTS ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Total: ${cases.length}`);

if (failed > 0) {
  process.exitCode = 1;
}
