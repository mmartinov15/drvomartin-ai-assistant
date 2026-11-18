
import assert from "node:assert/strict";
import { findMatchingProducts } from "../src/services/productMatcher.js";
import { extractNegativePreferences } from "../src/services/negativePreferences.js";
import { productCatalog } from "../src/data/productCatalog.js";

function evaluate(question: string) {
    const preferences = extractNegativePreferences(question);

    return findMatchingProducts(question, {
        catalog: productCatalog,
        excludedMaterials: preferences.excludedMaterials,
    }).filter(
        (match) =>
            !preferences.excludedCollections.includes(
                match.product.collection,
            ),
    );
}

// Test 1: Kupac odbija Memory kolekciju
const memoryQuestion =
    "Ne želim Memory prsten. Tražim običan drveni prsten.";

const memoryMatches = evaluate(memoryQuestion);

assert.ok(
    memoryMatches.every(
        (match) => match.product.collection !== "Memory",
    ),
    "Memory collection must be excluded",
);

console.log("PASS: Memory collection exclusion");

// Test 2: Kupac odbija određeni materijal
const materialQuestion =
    "Želim drveni prsten, ali bez čelika.";

const materialMatches = evaluate(materialQuestion);

assert.ok(
    materialMatches.every(
        (match) =>
            !match.product.materials.some((material) =>
                /čelik|celik/i.test(material),
            ),
    ),
    "Steel material must be excluded",
);

console.log("PASS: Steel material exclusion");

// Test 3: Kupac ne želi burme
const ringQuestion =
    "Želim prsten sa dlakom ljubimca, ali ne želim burme.";

const ringMatches = evaluate(ringQuestion);

assert.ok(
    ringMatches.every(
        (match) => !/burm/i.test(match.product.name),
    ),
    "Wedding bands must be excluded",
);

console.log("PASS: Wedding band exclusion");
