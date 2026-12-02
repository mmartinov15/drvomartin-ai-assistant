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
  decision: ResponseDecision;
  matches: ProductMatch[];
  includes?: string[];
  excludes?: string[];
  expectNull?: boolean;
}

const cases: TestCase[] = [
  {
    name: "General ring clarification",
    decision: {
      type: "clarification",
      reason: "ring_preferences_required",
      requiresContact: false,
    },
    matches: [standardMatch],
    includes: ["Bentwood", "Steel Line", "Da li"],
    excludes: ["5.000 RSD"],
  },

  {
    name: "Engagement clarification recommends Moderna",
    decision: {
      type: "clarification",
      reason: "engagement_preferences_required",
      requiresContact: false,
    },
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
    decision: {
      type: "clarification",
      reason: "engagement_preferences_required",
      requiresContact: false,
    },
    matches: [standardMatch],
    includes: ["veridbu", "vrstu drveta", "veličinu"],
    excludes: ["Moderna"],
  },

  {
    name: "Selectable olive material explanation",
    decision: {
      type: "product_recommendation",
      reason: "matching_catalog_product",
      requiresContact: false,
    },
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
    decision: {
      type: "product_recommendation",
      reason: "matching_catalog_product",
      requiresContact: false,
    },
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
    decision: {
      type: "category_recommendation",
      reason: "general_wedding_bands_request",
      requiresContact: false,
    },
    matches: [],
    includes: ["Bentwood burme", "Steel Line", businessRules.urls.weddingBands],
  },

  {
    name: "Available Memory requires contact",
    decision: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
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
    decision: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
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
    decision: {
      type: "contact_required",
      reason: "memory_requires_contact",
      requiresContact: true,
    },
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
];

let passed = 0;
let failed = 0;

for (const testCase of cases) {
  try {
    const result = buildBusinessResponse(testCase.decision, testCase.matches);

    if (testCase.expectNull) {
      assert.equal(result, null);
    } else {
      assert.ok(result, "Response must not be empty");

      for (const text of testCase.includes ?? []) {
        assert.ok(result.includes(text), `Missing expected text: ${text}`);
      }

      for (const text of testCase.excludes ?? []) {
        assert.ok(!result.includes(text), `Unexpected text: ${text}`);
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
