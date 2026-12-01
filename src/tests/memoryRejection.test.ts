import assert from "node:assert/strict";
import { rejectsMemory } from "../services/productRules.js";

const testCases = [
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
];

for (const testCase of testCases) {
  assert.equal(
    rejectsMemory(testCase.question),
    testCase.expected,
    `Incorrect Memory rejection: ${testCase.question}`,
  );

  console.log("PASS:", testCase.question);
}

console.log(`Results: ${testCases.length}/${testCases.length}`);
