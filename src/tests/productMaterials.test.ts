import assert from "node:assert/strict";
import type { CatalogProduct } from "../data/productCatalog.js";
import { getProductMaterials } from "../services/productMaterials.js";

const product: CatalogProduct = {
  id: "test-variable-001",
  name: "Steel Line prsten sa izborom drveta",
  collection: "Steel Line",
  productType: "ring",
  productFeatures: ["standard"],
  materials: ["nerđajući čelik"],
  features: [],
  attributes: [
    {
      name: "Drvo",
      options: ["Maslina", "Orah", "Ebony"],
      isVariation: true,
    },
    {
      name: "Drvo Deluxe",
      options: ["Ne", "Tikovina"],
      isVariation: true,
    },
    {
      name: "Žica",
      options: ["Bez žice", "Bakar - Narandžasta"],
      isVariation: true,
    },
    {
      name: "Boja smole",
      options: ["Tirkiz"],
      isVariation: true,
    },
    {
      name: "Veličina",
      options: ["52", "54", "56"],
      isVariation: true,
    },
  ],
  price: null,
  currency: "RSD",
  productUrl: null,
};

const result = getProductMaterials(product);

assert.deepEqual(result.fixed, ["nerđajući čelik"]);
console.log("PASS: Fixed materials");

assert.ok(result.selectable.includes("maslina"));
console.log("PASS: Selectable olive wood");

assert.ok(result.selectable.includes("orah"));
console.log("PASS: Selectable walnut");

assert.ok(result.selectable.includes("ebony"));
console.log("PASS: Selectable ebony");

assert.ok(result.selectable.includes("tikovina"));
console.log("PASS: Deluxe wood");

assert.ok(result.selectable.includes("bakar"));
console.log("PASS: Selectable wire");

assert.ok(!result.searchable.includes("tirkiz"));
console.log("PASS: Resin color is not a crystal");

assert.ok(result.searchable.includes("prirodno drvo"));
console.log("PASS: Generic wood search");

assert.equal(result.selectable.length, 5);
console.log("PASS: No invalid selectable materials");

const fixedWoodProduct: CatalogProduct = {
  ...product,
  id: "test-fixed-001",
  materials: ["nerđajući čelik", "maslina"],
  attributes: [],
};

const fixedResult = getProductMaterials(fixedWoodProduct);

assert.ok(fixedResult.fixed.includes("maslina"));
assert.equal(fixedResult.selectable.length, 0);
console.log("PASS: Fixed wood remains fixed");

console.log("\nResults: 10/10");
