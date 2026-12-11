import assert from "node:assert/strict";

import { matchStoreFaq } from "../services/storeFaq.js";

// Real customer questions from testing on staging (4 Dec 2026).
const faqCases: Array<[string, string]> = [
  ["kako da odredim velicinu?", "ring_size"],
  ["kako da vas kontaktiram", "contact"],
  ["kako da porucim", "ordering"],
  ["gde se nalazite", "location"],
  ["imate li prstenje sa zlatom", "metals"],
  ["koji je rok izrade i dostave", "delivery"],
  ["imate li zlatne?", "metals"],
  ["da li radite graviranje", "engraving"],
  ["da li saljete u inostranstvo", "shipping_abroad"],
  ["koje su cene prstenja", "prices"],
  ["Da li može kasnije da se promeni veličina?", "resizing"],
  ["Kako se plaća?", "payment"],
  ["kako da platim", "payment"],
  ["Šta ako prsten izgubi sjaj, imate li garanciju?", "returns"],
  ["Koliko košta dostava?", "delivery"],
  ["Da li imate Steel Line prsten od zlata?", "metals"],
];

// Specific product requests must go to the product pipeline.
const productQuestions = [
  "Tražim burme od čelika i drveta.",
  "Želim prsten od čelika, ali bez kristala.",
  "Tražim prsten sa žicom.",
  "Koliko košta Bentwood prsten od masline?",
  "Želim da poručim Steel Line burme od bresta.",
  "Želim prsten sa dlakom mog psa.",
];

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${name}`);
    console.error(error);
  }
}

for (const [question, topic] of faqCases) {
  test(`FAQ "${question}" → ${topic}`, () => {
    assert.equal(matchStoreFaq(question)?.topic, topic);
  });
}

for (const question of productQuestions) {
  test(`Product "${question}" → pipeline`, () => {
    assert.equal(matchStoreFaq(question), null);
  });
}

console.log("\n========== FINAL RESULTS ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
