import assert from "node:assert/strict";

import { rejectsMemory } from "../services/productRules.js";

interface TestCase {
  question: string;
  expected: boolean;
}

const testCases: TestCase[] = [
  // Existing regression tests.
  {
    question: "Ne želim Memory prsten.",
    expected: true,
  },
  {
    question: "Želim Memory prsten sa kosom, ali bez dlake ljubimca.",
    expected: false,
  },
  {
    question: "Želim čelični prsten, ali ne Memory.",
    expected: true,
  },
  {
    question: "Ne želim prsten sa ličnim uspomenama.",
    expected: true,
  },
  {
    question: "Ne želim prsten sa dlakom psa. Tražim običan drveni prsten.",
    expected: true,
  },
  {
    question: "Želim Memory prsten bez dlake ljubimca.",
    expected: false,
  },
  {
    question: "Želim prsten sa dečjom kosom.",
    expected: false,
  },
  {
    question: "Želim prsten od čelika i masline.",
    expected: false,
  },
  {
    question: "Zelim celicni prsten, ali ne Memory.",
    expected: true,
  },

  // Extended Memory preference tests.
  {
    question: "Želim prsten sa peskom, ali ne želim dlaku psa.",
    expected: false,
  },
  {
    question: "Želim prsten sa perjem, ali ne želim dečju kosu.",
    expected: false,
  },
  {
    question: "Želim prsten sa dečjom kosom, ali bez peska.",
    expected: false,
  },
  {
    question: "Želim Memory prsten bez peska.",
    expected: false,
  },
  {
    question: "Želim prsten sa peskom, ali bez perja.",
    expected: false,
  },
  {
    question: "Želim prsten bez peska.",
    expected: true,
  },
  {
    question: "Želim prsten bez perja.",
    expected: true,
  },
  {
    question: "Želim prsten bez dečje kose.",
    expected: true,
  },
  {
    question: "Želim prsten sa ametistom, bez ličnih uspomena.",
    expected: true,
  },
  {
    question: "Želim prsten sa ametistom, ali bez tirkiza.",
    expected: false,
  },
  {
    question: "",
    expected: false,
  },
];

let passed = 0;
let failed = 0;

for (const testCase of testCases) {
  try {
    const actual = rejectsMemory(testCase.question);

    assert.equal(
      actual,
      testCase.expected,
      `Incorrect Memory rejection: ${testCase.question}`,
    );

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
console.log(`Total: ${testCases.length}`);

if (failed > 0) {
  process.exitCode = 1;
}
