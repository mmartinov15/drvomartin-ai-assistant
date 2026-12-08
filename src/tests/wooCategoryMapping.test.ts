import assert from "node:assert/strict";
import { mapWooCategories } from "../services/wooCategoryMapping.js";

const cases = [
  {
    name: "Moderna Bagrem",
    slugs: ["prstenje"],
    collection: "Bentwood",
    productType: "ring",
    features: ["standard"],
  },
  {
    name: "Bentwood Moderna",
    slugs: ["prstenje", "bentwood-epoxy"],
    collection: "Bentwood",
    productType: "ring",
    features: ["epoxy"],
  },
  {
    name: "Geometrijski prsten",
    slugs: ["geometrija"],
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    name: "Steel Line Memory prsten",
    slugs: ["steel-line-prstenje-sa-licnim-uspomenama"],
    collection: "Steel Line",
    productType: "ring",
    features: ["memory"],
  },
  {
    name: "Memory burme",
    slugs: ["metal-i-drvo-burme", "steel-line-burme-sa-licnim-uspomenama"],
    collection: "Steel Line",
    productType: "wedding_bands",
    features: ["memory"],
  },
  {
    name: "Bentwood burme sa žicom",
    slugs: ["burme", "bentwood-burme", "bentwood-sa-zicom-burme"],
    collection: "Bentwood",
    productType: "wedding_bands",
    features: ["wire"],
  },
  {
    name: "Steel Line burme sa kristalima",
    slugs: ["steel-line-burme-sa-kristalima-i-poludragim-kamenjem"],
    collection: "Steel Line",
    productType: "wedding_bands",
    features: ["crystal"],
  },
  {
    name: "Drvena kutijica",
    slugs: ["kutijice-za-prstenje"],
    collection: "Other",
    productType: "ring_box",
    features: [],
  },
  {
    name: "Merač za prstenje",
    slugs: [],
    collection: "Other",
    productType: "ring_sizer",
    features: [],
  },
  {
    name: "Nepoznat proizvod",
    slugs: ["unknown"],
    collection: "Other",
    productType: "other",
    features: [],
  },

  {
    name: "Prsten Oblutak",
    slugs: ["prstenje", "bentwood-prstenje"],
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    name: "Prsten Piramida 2",
    slugs: ["prstenje"],
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    name: "Prsten Kocka",
    slugs: ["prstenje"],
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    name: "Geometrijska elegancija",
    slugs: ["prstenje"],
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    name: "Prsten Tirkiz 2",
    slugs: ["prstenje", "bentwood-epoxy"],
    collection: "Bentwood",
    productType: "ring",
    features: ["epoxy"],
  },
];

for (const testCase of cases) {
  const result = mapWooCategories(
    testCase.slugs.map((slug) => ({
      name: slug,
      slug,
    })),
    testCase.name,
  );

  assert.equal(result.collection, testCase.collection);
  assert.equal(result.productType, testCase.productType);
  assert.deepEqual(result.productFeatures, testCase.features);

  console.log(`PASS: ${testCase.name}`);
}

console.log(`\n${cases.length}/${cases.length} tests passed.`);
