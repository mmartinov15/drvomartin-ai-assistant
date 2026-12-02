import assert from "node:assert/strict";

import { createResponseContext } from "../services/responseContext.js";

const testCases = [
  {
    question: "Želim prsten.",
    expected: [true, true, true, true],
  },
  {
    question: "Želim prsten bez čelika.",
    expected: [true, false, false, true],
  },
  {
    question: "Ne želim Steel Line.",
    expected: [true, false, false, true],
  },
  {
    question: "Ne želim Bentwood.",
    expected: [false, true, true, true],
  },
  {
    question: "Ne želim Memory.",
    expected: [true, true, false, true],
  },
  {
    question: "Želim Memory bez dlake ljubimca.",
    expected: [true, true, true, true],
  },
  {
    question: "Želim prsten bez ametista.",
    expected: [true, true, true, true],
  },
  {
    question: "Ne želim Bentwood. Ne želim Steel Line.",
    expected: [false, false, false, true],
  },
  {
    question: "Želim prsten bez drveta.",
    expected: [false, true, true, false],
  },
  {
    question: "Želim prsten bez čelika i drveta.",
    expected: [false, false, false, false],
  },
  {
    question: "Ne želim Steel Line. Želim Bentwood.",
    expected: [true, false, false, true],
  },
  {
    question: "",
    expected: [true, true, true, true],
  },
];

let passed = 0;
let failed = 0;

for (const testCase of testCases) {
  try {
    const context = createResponseContext(testCase.question);

    const actual = [
      context.allowsBentwood,
      context.allowsSteelLine,
      context.allowsMemory,
      context.allowsWood,
    ];

    assert.deepEqual(actual, testCase.expected);

    passed++;
    console.log("PASS:", testCase.question || "Empty question");
  } catch (error) {
    failed++;
    console.error("FAIL:", testCase.question);
    console.error(error);
  }
}

console.log("\n========== FINAL RESULTS ==========");
console.log("Passed:", passed);
console.log("Failed:", failed);
console.log("Total:", testCases.length);

if (failed > 0) {
  process.exitCode = 1;
}
