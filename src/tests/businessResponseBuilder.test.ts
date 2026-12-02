import assert from "node:assert/strict";

import { buildBusinessResponse } from "../services/businessResponseBuilder.js";
import { businessRules } from "../data/businessRules.js";

import type { ProductMatch } from "../services/productMatcher.js";
import type { ResponseDecision } from "../data/responseTypes.js";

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
    productUrl: "https://drvomartin.com/product/test-standard/",
    stockStatus: "instock",
    wooType: "simple",
  },
  score: 30,
  matchedTerms: ["maslina"],
};

const modernaMatch: ProductMatch = {
  product: {
    ...standardMatch.product,
    id: "test-moderna",
    name: "Bentwood prsten od oraha sa epoxy smolom – Moderna",
    productFeatures: ["epoxy"],
    materials: ["prirodno drvo", "epoxy smola"],
    attributes: [
      {
        name: "Drvo",
        slug: "pa_drvo",
        options: ["Maslina", "Orah", "Ebony"],
        isVariation: true,
      },
    ],
    price: 5300,
    wooType: "variable",
    productUrl: "https://drvomartin.com/product/prsten-moderna/",
  },
  score: 40,
  matchedTerms: ["maslina"],
};

const memoryMatch: ProductMatch = {
  product: {
    ...standardMatch.product,
    id: "test-memory",
    name: "Prsten sa dečjom kosom – Steel Line Memory",
    collection: "Steel Line",
    productFeatures: ["memory"],
    materials: ["nerđajući čelik", "dečja kosa"],
    price: 7000,
    productUrl: "https://drvomartin.com/product/prsten-sa-decijom-kosom/",
  },
  score: 30,
  matchedTerms: ["dečja kosa"],
};

const ringSizerMatch: ProductMatch = {
  product: {
    ...standardMatch.product,
    id: "test-sizer",
    name: "Merač veličine prstena",
    collection: "Other",
    productType: "ring_sizer",
    productFeatures: [],
    purposes: [],
    materials: [],
    price: 0,
    productUrl: "https://drvomartin.com/product/test-sizer/",
  },
  score: 20,
  matchedTerms: [],
};

interface TestCase {
  name: string;
  question?: string;
  decision: ResponseDecision;
  matches: ProductMatch[];
  includes?: string[];
  excludes?: string[];
  expectNull?: boolean;
}

const ringClarification: ResponseDecision = {
  type: "clarification",
  reason: "ring_preferences_required",
  requiresContact: false,
};

const engagementClarification: ResponseDecision = {
  type: "clarification",
  reason: "engagement_preferences_required",
  requiresContact: false,
};

const weddingCategory: ResponseDecision = {
  type: "category_recommendation",
  reason: "general_wedding_bands_request",
  requiresContact: false,
};

const productRecommendation: ResponseDecision = {
  type: "product_recommendation",
  reason: "matching_catalog_product",
  requiresContact: false,
};

const memoryContact: ResponseDecision = {
  type: "contact_required",
  reason: "memory_requires_contact",
  requiresContact: true,
};

const cases: TestCase[] = [
  // ==========================================
  // EXISTING BUSINESS RESPONSE TESTS
  // ==========================================

  {
    name: "General ring clarification",
    decision: ringClarification,
    matches: [standardMatch],
    includes: ["Bentwood", "Steel Line", "Da li"],
    excludes: ["5.000 RSD"],
  },

  {
    name: "Engagement clarification recommends Moderna",
    decision: engagementClarification,
    matches: [standardMatch, modernaMatch],
    includes: [
      "Moderna",
      "vrstu drveta",
      "veličinu",
      modernaMatch.product.productUrl!,
    ],
  },

  {
    name: "Engagement clarification without Moderna",
    decision: engagementClarification,
    matches: [standardMatch],
    includes: ["veridbu", "vrstu drveta", "veličinu"],
    excludes: ["Moderna"],
  },

  {
    name: "Selectable olive material explanation",
    decision: productRecommendation,
    matches: [modernaMatch],
    includes: [
      "Moderna",
      "maslina",
      "ponuđenim opcijama",
      "5.300 RSD",
      "Konačnu cenu proverite",
      modernaMatch.product.productUrl!,
    ],
  },

  {
    name: "Standard product recommendation",
    decision: productRecommendation,
    matches: [standardMatch],
    includes: [
      standardMatch.product.name,
      "5.000 RSD",
      standardMatch.product.productUrl!,
    ],
    excludes: ["Konačnu cenu proverite"],
  },

  {
    name: "Wedding bands category link",
    decision: weddingCategory,
    matches: [],
    includes: ["Bentwood burme", "Steel Line", businessRules.urls.weddingBands],
  },

  {
    name: "Available Memory requires contact",
    decision: memoryContact,
    matches: [memoryMatch],
    includes: [
      "Memory",
      "kontaktirate",
      businessRules.urls.contact,
      memoryMatch.product.productUrl!,
    ],
    excludes: ["7.000 RSD"],
  },

  {
    name: "Unavailable Memory requires contact",
    decision: memoryContact,
    matches: [
      {
        ...memoryMatch,
        product: {
          ...memoryMatch.product,
          stockStatus: "outofstock",
        },
      },
    ],
    includes: [
      "Memory",
      "nije označen kao dostupan na stanju",
      businessRules.urls.contact,
    ],
  },

  {
    name: "Memory without catalog match",
    decision: memoryContact,
    matches: [],
    includes: ["Memory", businessRules.urls.contact],
  },

  {
    name: "Custom order without manufacturing guarantee",
    decision: {
      type: "custom_order",
      reason: "no_catalog_match",
      requiresContact: true,
    },
    matches: [],
    includes: ["utvrdili mogućnost izrade", businessRules.urls.contact],
    excludes: ["garantujemo", "sigurno možemo"],
  },

  {
    name: "Free standalone ring sizer",
    decision: {
      type: "product_recommendation",
      reason: "free_ring_sizer",
      requiresContact: false,
    },
    matches: [ringSizerMatch],
    includes: [
      "besplatan",
      "samostalno",
      "bez kupovine prstena",
      ringSizerMatch.product.productUrl!,
    ],
    excludes: ["Cena je 0 RSD"],
  },

  {
    name: "Free ring sizer without catalog match",
    decision: {
      type: "product_recommendation",
      reason: "free_ring_sizer",
      requiresContact: false,
    },
    matches: [],
    includes: ["besplatan", "samostalno", businessRules.urls.contact],
  },

  {
    name: "Unavailable standard product",
    decision: {
      type: "contact_required",
      reason: "product_unavailable",
      requiresContact: true,
    },
    matches: [
      {
        ...standardMatch,
        product: {
          ...standardMatch.product,
          stockStatus: "outofstock",
        },
      },
    ],
    includes: [
      "nije označen kao dostupan na stanju",
      "provere dostupnosti",
      businessRules.urls.contact,
    ],
  },

  {
    name: "Informational response delegates to existing generator",
    decision: {
      type: "informational",
      reason: "informational_question",
      requiresContact: false,
    },
    matches: [],
    expectNull: true,
  },

  // ==========================================
  // NEGATIVE PREFERENCE RESPONSE TESTS
  // ==========================================

  {
    name: "General clarification excludes steel",
    question: "Želim prsten bez čelika.",
    decision: ringClarification,
    matches: [standardMatch],
    includes: ["Bentwood", "vrstu drveta"],
    excludes: ["Steel Line", "čelik", "čelika"],
  },

  {
    name: "General clarification excludes Steel Line",
    question: "Ne želim Steel Line.",
    decision: ringClarification,
    matches: [standardMatch],
    includes: ["Bentwood", "Da li"],
    excludes: ["Steel Line", "čelika"],
  },

  {
    name: "General clarification excludes Bentwood",
    question: "Ne želim Bentwood.",
    decision: ringClarification,
    matches: [],
    includes: ["Steel Line", "Da li"],
    excludes: ["Bentwood"],
  },

  {
    name: "General clarification excludes both collections",
    question: "Ne želim Bentwood. Ne želim Steel Line.",
    decision: ringClarification,
    matches: [],
    includes: ["željenom materijalu"],
    excludes: ["Bentwood", "Steel Line"],
  },

  {
    name: "General clarification excludes wood",
    question: "Želim prsten bez drveta.",
    decision: ringClarification,
    matches: [],
    includes: ["željenom materijalu"],
    excludes: ["Bentwood", "Steel Line", "vrstu drveta", "prirodnog drveta"],
  },

  {
    name: "Wedding clarification excludes steel",
    question: "Želim burme bez čelika.",
    decision: weddingCategory,
    matches: [],
    includes: ["Bentwood burme", "Da li"],
    excludes: ["Steel Line", "čeličnom", businessRules.urls.weddingBands],
  },

  {
    name: "Wedding clarification excludes Bentwood",
    question: "Želim burme, ali ne Bentwood.",
    decision: weddingCategory,
    matches: [],
    includes: ["Steel Line", "Da li"],
    excludes: ["Bentwood", businessRules.urls.weddingBands],
  },

  {
    name: "Wedding request excludes both collections",
    question: "Želim burme. Ne želim Bentwood. Ne želim Steel Line.",
    decision: weddingCategory,
    matches: [],
    includes: ["proverili mogućnost", businessRules.urls.contact],
    excludes: ["Bentwood", "Steel Line", businessRules.urls.weddingBands],
  },

  {
    name: "Wedding request with excluded material avoids unfiltered category",
    question: "Želim burme bez masline.",
    decision: weddingCategory,
    matches: [],
    includes: ["Bentwood", "Steel Line", "željeni materijal"],
    excludes: ["maslina", "masline", businessRules.urls.weddingBands],
  },

  {
    name: "Memory with specific material exclusion",
    question: "Želim Memory sa dečjom kosom, ali bez dlake ljubimca.",
    decision: memoryContact,
    matches: [memoryMatch],
    includes: ["Memory", "dečjom kosom", businessRules.urls.contact],
    excludes: ["dlaka", "dlake", "dlakom", "ljubimca", "7.000 RSD"],
  },
];

// ==========================================
// TEST RUNNER
// ==========================================

let passed = 0;
let failed = 0;

for (const testCase of cases) {
  try {
    const result = buildBusinessResponse(
      testCase.decision,
      testCase.matches,
      testCase.question ?? "",
    );

    if (testCase.expectNull) {
      assert.equal(result, null);
    } else {
      assert.ok(result, "Response must not be empty");

      const normalizedResult = result.toLowerCase();

      for (const text of testCase.includes ?? []) {
        assert.ok(
          normalizedResult.includes(text.toLowerCase()),
          `Missing expected text: ${text}\nResponse: ${result}`,
        );
      }

      for (const text of testCase.excludes ?? []) {
        assert.ok(
          !normalizedResult.includes(text.toLowerCase()),
          `Unexpected text: ${text}\nResponse: ${result}`,
        );
      }
    }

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
