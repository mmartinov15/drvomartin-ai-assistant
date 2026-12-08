import assert from "node:assert/strict";
import { productCatalog, type CatalogProduct } from "../data/productCatalog.js";
import { findMatchingProducts } from "../services/productMatcher.js";

const matches = findMatchingProducts(
  "Tražim prsten od čelika, masline i ametista.",
);

assert.equal(matches.length, 1);
assert.equal(matches[0]?.product.id, "demo-steel-002");
console.log("PASS: All requested materials must match");

assert.equal(matches[0]?.matchedTerms.length, 3);
console.log("PASS: Correct matched materials");

const steelMatches = findMatchingProducts("Želim Steel Line prsten.", {
  collection: "Steel Line",
});

// Memory products appear only when the customer asks for a keepsake.
assert.equal(steelMatches.length, 2);
assert.ok(steelMatches.every((match) => match.product.collection !== "Memory"));
console.log("PASS: Collection search without materials excludes Memory");

const memoryMatches = findMatchingProducts("Želim Memory prsten.", {
  collection: "Steel Line",
  productFeatures: ["memory"],
});

assert.equal(memoryMatches.length, 1);
assert.equal(memoryMatches[0]?.product.id, "demo-memory-001");
console.log("PASS: Memory feature filtering");

const withoutMemory = findMatchingProducts(
  "Želim čelični prsten, ali ne Memory.",
  { collection: "Steel Line" },
);

assert.equal(withoutMemory.length, 2);
console.log("PASS: Memory exclusion");

const withoutHair = findMatchingProducts(
  "Želim čelični prsten bez dlake ljubimca.",
);

assert.equal(withoutHair.length, 2);
console.log("PASS: Negative material filtering");

const woodenRings = findMatchingProducts("Želim drveni prsten.");

assert.ok(woodenRings.length > 0);
console.log("PASS: Generic wood matching");

const noMatches = findMatchingProducts("Želim prsten od amaranta i ametista.");

assert.equal(noMatches.length, 0);
console.log("PASS: No unrelated product recommendations");

const variableProduct: CatalogProduct = {
  id: "test-moderna",
  name: "Bentwood prsten Moderna",
  collection: "Bentwood",
  productType: "ring",
  productFeatures: ["epoxy"],
  purposes: ["engagement", "personal", "gift"],
  materials: ["prirodno drvo", "epoxy smola"],
  features: [],
  attributes: [
    {
      name: "Drvo",
      options: ["Maslina", "Orah", "Ebony"],
      isVariation: true,
    },
  ],
  price: 5300,
  currency: "RSD",
  productUrl: null,
  stockStatus: "instock",
};

const catalog = [...productCatalog, variableProduct];

const selectableMatches = findMatchingProducts("Želim prsten od masline.", {
  catalog,
  collection: "Bentwood",
});

assert.equal(selectableMatches[0]?.product.id, "test-moderna");
console.log("PASS: Selectable wood matching");

const engagementMatches = findMatchingProducts("Želim verenički prsten.", {
  catalog,
  productType: "ring",
  purposes: ["engagement"],
});

assert.equal(engagementMatches[0]?.product.id, "test-moderna");
console.log("PASS: Moderna engagement priority");

const withoutOlive = findMatchingProducts(
  "Želim drveni prsten, ali ne maslinu.",
  { catalog },
);

assert.ok(withoutOlive.some((match) => match.product.id === "test-moderna"));
console.log("PASS: Optional rejected wood does not exclude product");

const weddingBands: CatalogProduct = {
  ...variableProduct,
  id: "test-wedding-bands",
  name: "Bentwood burme",
  productType: "wedding_bands",
  purposes: ["wedding"],
};

const bandMatches = findMatchingProducts("Burme", {
  catalog: [...catalog, weddingBands],
  productType: "wedding_bands",
});

assert.equal(bandMatches.length, 1);
assert.equal(bandMatches[0]?.product.id, "test-wedding-bands");
console.log("PASS: Strict product type filtering");

console.log("\nResults: 12/12");
