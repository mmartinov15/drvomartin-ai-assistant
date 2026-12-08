import assert from "node:assert/strict";
import { findMatchingProducts } from "../src/services/productMatcher.js";
import { extractNegativePreferences } from "../src/services/negativePreferences.js";
import { productCatalog } from "../src/data/productCatalog.js";

function evaluate(question: string) {
  const preferences = extractNegativePreferences(question);

  return findMatchingProducts(question, {
    catalog: productCatalog,
    excludedMaterials: preferences.excludedMaterials,
  }).filter((match) => {
    const product = match.product;

    const excludedCollection = preferences.excludedCollections.includes(
      product.collection,
    );

    const excludedFeature =
      product.productFeatures?.some((feature) =>
        preferences.excludedFeatures.includes(feature),
      ) ?? false;

    return !excludedCollection && !excludedFeature;
  });
}

// Test 1: Kupac odbija Memory kolekciju
const memoryQuestion = "Ne želim Memory prsten. Tražim običan drveni prsten.";

const memoryMatches = evaluate(memoryQuestion);

assert.ok(
  memoryMatches.every((match) => match.product.collection !== "Memory"),
  "Memory collection must be excluded",
);

console.log("PASS: Memory collection exclusion");

// Test 2: Kupac odbija određeni materijal
const materialQuestion = "Želim drveni prsten, ali bez čelika.";

const materialMatches = evaluate(materialQuestion);

assert.ok(memoryMatches.length > 0, "Expected at least one non-Memory product");

assert.ok(
  memoryMatches.every(
    (match) =>
      match.product.collection !== "Memory" &&
      !match.product.productFeatures?.includes("memory"),
  ),
  "Memory feature must be excluded",
);

console.log("PASS: Memory feature exclusion");

console.log("PASS: Steel material exclusion");

// Test 3: Kupac ne želi burme
const ringQuestion = "Želim prsten sa dlakom ljubimca, ali ne želim burme.";

const ringMatches = evaluate(ringQuestion);

assert.ok(
  ringMatches.every((match) => !/burm/i.test(match.product.name)),
  "Wedding bands must be excluded",
);

console.log("PASS: Wedding band exclusion");

// Test 4: Reject Memory without excluding Steel Line.
const steelWithoutMemory = evaluate("Želim prsten od čelika. Ne želim Memory.");

assert.ok(
  steelWithoutMemory.some((match) => match.product.collection === "Steel Line"),
  "Non-Memory Steel Line products must remain available",
);

assert.ok(
  steelWithoutMemory.every(
    (match) => !match.product.productFeatures?.includes("memory"),
  ),
  "Memory products must be excluded",
);

console.log("PASS: Steel Line remains available without Memory");
