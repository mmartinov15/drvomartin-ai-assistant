
import { checkResponseConsistency } from "../services/responseConsistency.js";
import type { AIResponse } from "../schemas/aiResponse.js";

const tests: {
  name: string;
  response: AIResponse;
  expectedIssues: number;
}[] = [
  {
    name: "Usklađena Memory preporuka",
    response: {
      intent: "product_recommendation",
      collection: "Memory",
      confidence: 0.9,
      reply: "Preporučujemo Memory kolekciju.",
    },
    expectedIssues: 0,
  },
  {
    name: "Neusklađena Bentwood preporuka",
    response: {
      intent: "product_recommendation",
      collection: "Other",
      confidence: 0.9,
      reply: "Preporučujemo Bentwood.",
    },
    expectedIssues: 1,
  },
  {
    name: "Ispravno odbijanje druge kolekcije",
    response: {
      intent: "product_recommendation",
      collection: "Bentwood",
      confidence: 0.9,
      reply: "Ne preporučujemo Memory, već Bentwood.",
    },
    expectedIssues: 0,
  },
];

let passed = 0;

for (const test of tests) {
  const issues = checkResponseConsistency(test.response);
  const success = issues.length === test.expectedIssues;

  console.log(
    `${success ? "PASS" : "FAIL"}: ${test.name}`
  );

  if (!success) {
    console.log("Issues:", issues);
  } else {
    passed++;
  }
}

console.log(`Results: ${passed}/${tests.length}`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
