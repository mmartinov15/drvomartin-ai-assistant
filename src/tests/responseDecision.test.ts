import assert from "node:assert/strict";

import { decideResponse } from "../services/responseDecision.js";

import type { Classification } from "../schemas/classification.js";
import type { ProductMatch } from "../services/productMatcher.js";
import type { ResponseDecision } from "../data/responseTypes.js";

function classification(
  overrides: Partial<Classification> = {},
): Classification {
  return {
    intent: "product_recommendation",
    collection: "Other",
    productType: "ring",
    productFeatures: [],
    purposes: [],
    confidence: 0.9,
    ...overrides,
  };
}

const standardMatch: ProductMatch = {
  product: {
    id: "test-standard",
    name: "Bentwood prsten od masline",
    collection: "Bentwood",
    productType: "ring",
    productFeatures: ["standard"],
    purposes: ["personal", "engagement"],
    materials: ["maslina", "prirodno drvo"],
    features: [],
    price: 5000,
    currency: "RSD",
    productUrl: null,
    stockStatus: "instock",
  },
  score: 30,
  matchedTerms: ["maslina"],
};

const memoryMatch: ProductMatch = {
  product: {
    ...standardMatch.product,
    id: "test-memory",
    name: "Memory prsten sa dečjom kosom",
    collection: "Steel Line",
    productFeatures: ["memory"],
    materials: ["nerđajući čelik", "dečja kosa"],
    stockStatus: "instock",
  },
  score: 30,
  matchedTerms: ["dečja kosa"],
};

const unavailableMatch: ProductMatch = {
  ...standardMatch,
  product: {
    ...standardMatch.product,
    stockStatus: "outofstock",
  },
};

interface TestCase {
  name: string;
  question: string;
  classification: Classification;
  matches: ProductMatch[];
  expected: ResponseDecision;
}

const cases: TestCase[] = [
  {
    name: "General wooden ring clarification",
    question: "Tražim drveni prsten.",
    classification: classification(),
    matches: [standardMatch],
    expected: {
      type: "clarification",
      reason: "ring_preferences_required",
      requiresContact: false,
    },
  },
  {
    name: "General engagement clarification",
    question: "Želim verenički prsten.",
    classification: classification({
      purposes: ["engagement"],
    }),
    matches: [standardMatch],
    expected: {
      type: "clarification",
      reason: "engagement_preferences_required",
      requiresContact: false,
    },
  },
  {
    name: "Specific engagement material",
    question: "Želim verenički prsten od masline.",
    classification: classification({
      purposes: ["engagement"],
    }),
    matches: [standardMatch],
    expected: {
      type: "product_recommendation",
      reason: "matching_catalog_product",
      requiresContact: false,
    },
  },
  {
    name: "Wedding bands category",
    question: "Tražim burme.",
    classification: classification({
      productType: "wedding_bands",
    }),
    matches: [],
    expected: {
      type: "category_recommendation",
      reason: "general_wedding_bands_request",
      requiresContact: false,
    },
  },
  {
    name: "Available Memory requires contact",
    question: "Želim prsten sa dečjom kosom.",
    classification: classification({
      collection: "Steel Line",
      productFeatures: ["memory"],
    }),
    matches: [memoryMatch],
    expected: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
  },
  {
    name: "Unavailable Memory requires contact",
    question: "Želim prsten sa dečjom kosom.",
    classification: classification({
      collection: "Steel Line",
      productFeatures: ["memory"],
    }),
    matches: [
      {
        ...memoryMatch,
        product: {
          ...memoryMatch.product,
          stockStatus: "outofstock",
        },
      },
    ],
    expected: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
  },
  {
    name: "Memory without catalog match",
    question: "Želim Memory prsten sa perjem.",
    classification: classification({
      collection: "Steel Line",
      productFeatures: ["memory"],
    }),
    matches: [],
    expected: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
  },
  {
    name: "Free ring sizer",
    question: "Želim merač veličine prstena.",
    classification: classification({
      productType: "ring_sizer",
    }),
    matches: [],
    expected: {
      type: "product_recommendation",
      reason: "free_ring_sizer",
      requiresContact: false,
    },
  },
  {
    name: "Custom order requires contact",
    question: "Želim Bentwood prsten sa ametistom.",
    classification: classification({
      collection: "Bentwood",
      productFeatures: ["crystal"],
    }),
    matches: [],
    expected: {
      type: "custom_order",
      reason: "no_catalog_match",
      requiresContact: true,
    },
  },
  {
    name: "Unavailable standard product",
    question: "Želim prsten od masline.",
    classification: classification(),
    matches: [unavailableMatch],
    expected: {
      type: "contact_required",
      reason: "product_unavailable",
      requiresContact: true,
    },
  },
  {
    name: "Informational question",
    question: "Kako se održava drveni prsten?",
    classification: classification({
      intent: "product_question",
    }),
    matches: [],
    expected: {
      type: "informational",
      reason: "informational_question",
      requiresContact: false,
    },
  },
  {
    name: "Explicit Memory rejection",
    question: "Želim Steel Line prsten, ali ne Memory.",
    classification: classification({
      collection: "Steel Line",
    }),
    matches: [
      {
        ...standardMatch,
        product: {
          ...standardMatch.product,
          collection: "Steel Line",
        },
      },
    ],
    expected: {
      type: "product_recommendation",
      reason: "matching_catalog_product",
      requiresContact: false,
    },
  },
];

let passed = 0;
let failed = 0;

for (const testCase of cases) {
  try {
    const result = decideResponse(
      testCase.question,
      testCase.classification,
      testCase.matches,
    );

    assert.deepEqual(result, testCase.expected);

    console.log(`PASS: ${testCase.name}`);
    passed++;
  } catch (error) {
    console.error(`FAIL: ${testCase.name}`);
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
