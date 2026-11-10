import { checkResponseConsistency } from "../services/responseConsistency.js";
import type { AIResponse } from "../schemas/aiResponse.js";

const tests: {
  name: string;
  response: AIResponse;
  expectedIssues: number;
}[] = [
  {
    name: "Memory recommendation",
    response: {
      intent: "product_recommendation",
      collection: "Memory",
      confidence: 0.9,
      reply: "Preporucujemo Memory.",
    },
    expectedIssues: 0,
  },
  {
    name: "Wrong Bentwood recommendation",
    response: {
      intent: "product_recommendation",
      collection: "Other",
      confidence: 0.9,
      reply: "Preporucujemo Bentwood.",
    },
    expectedIssues: 1,
  },
  {
    name: "Correct rejection of Memory",
    response: {
      intent: "product_recommendation",
      collection: "Bentwood",
      confidence: 0.9,
      reply: "Ne preporucujemo Memory, vec Bentwood.",
    },
    expectedIssues: 0,
  },

  {
    name: "Negated recommendation with diacritics",
    response: {
      intent: "product_recommendation",
      collection: "Bentwood",
      confidence: 0.9,
      reply: "Ne preporučujemo Memory, već Bentwood.",
    },
    expectedIssues: 0,
  },
  {
    name: "Incorrect Steel Line recommendation",
    response: {
      intent: "product_recommendation",
      collection: "Other",
      confidence: 0.9,
      reply: "Predlažemo Steel Line kolekciju.",
    },
    expectedIssues: 1,
  },
  {
    name: "Negation in a longer sentence",
    response: {
      intent: "product_recommendation",
      collection: "Bentwood",
      confidence: 0.9,
      reply: "Za ovaj zahtev ne preporučujemo Memory, već Bentwood.",
    },
    expectedIssues: 0,
  },
  {
    name: "Recommendation using different wording",
    response: {
      intent: "product_recommendation",
      collection: "Other",
      confidence: 0.9,
      reply: "Najbolji izbor za vas je Bentwood.",
    },
    expectedIssues: 1,
  },
];

let passed = 0;

for (const test of tests) {
  const issues = checkResponseConsistency(test.response);
  const success = issues.length === test.expectedIssues;

  console.log(`${success ? "PASS" : "FAIL"}: ${test.name}`);

  if (success) {
    passed++;
  } else {
    console.log("Issues:", issues);
  }
}

console.log(`Results: ${passed}/${tests.length}`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
