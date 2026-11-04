
import { detectPurchaseIntent } from "../services/intentRules.js";

const tests = [
  {
    question: "Želim prsten sa dlakom psa.",
    expected: "product_recommendation",
  },
  {
    question: "Tražim običan drveni prsten.",
    expected: "product_recommendation",
  },
  {
    question: "Želim da sačuvam pesak u prstenu.",
    expected: "product_recommendation",
  },
  {
    question: "Ne želim prsten sa dlakom psa.",
    expected: null,
  },
  {
    question:
      "Ne želim prsten sa dlakom psa. " +
      "Tražim običan drveni prsten.",
    expected: "product_recommendation",
  },
  {
    question: "Da li pravite prstenje od čelika?",
    expected: null,
  },
];


let passed = 0;

for (const testCase of tests) {
  const actual = detectPurchaseIntent(testCase.question);
  const success = actual === testCase.expected;

  console.log(
    `${success ? "PASS" : "FAIL"}: ${testCase.question}`
  );

  if (!success) {
    console.log("Expected:", testCase.expected);
    console.log("Actual:", actual);
  } else {
    passed++;
  }
}

console.log(`Results: ${passed}/${tests.length}`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
