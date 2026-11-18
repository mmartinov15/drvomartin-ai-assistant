
import assert from "node:assert/strict";
import { buildProductRecommendationResponse } from "../src/services/productRecommendationResponse.js";
import type { ProductMatch } from "../src/services/productMatcher.js";

const productWithoutPrice: ProductMatch = {
  product: {
    id: "test-001",
    name: "Test drveni prsten",
    collection: "Bentwood",
    materials: ["drvo"],
    features: [],
    price: null,
    currency: "RSD",
    productUrl: null,
    stockStatus: "outofstock",
  },
  score: 5,
  matchedTerms: ["drvo"],
};

// Test 1: Cena i link nisu izmišljeni
const reply = buildProductRecommendationResponse([
  productWithoutPrice,
]);

assert.ok(reply !== null);
assert.match(reply, /Test drveni prsten/);
assert.doesNotMatch(reply, /Cena je|https?:\/\//);

console.log("PASS: No fabricated price or URL");

// Test 2: Out-of-stock upozorenje
assert.match(
  reply,
  /potvrditi dostupnost i mogućnost izrade/,
);

console.log("PASS: Out-of-stock safety warning");

assert.doesNotMatch(reply, / {2,}/);

console.log("PASS: No extra whitespace in recommendation");

// Test 3: Nema proizvoda
const emptyReply = buildProductRecommendationResponse([]);

assert.equal(emptyReply, null);

console.log("PASS: No fabricated product");
