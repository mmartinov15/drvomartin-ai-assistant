import assert from "node:assert/strict";

import { mapWooAttributes } from "../services/wooAttributeMapper.js";
import type { WooProduct } from "../services/woocommerceClient.js";

const product: WooProduct = {
  id: 16350,
  name: "Bentwood Moderna",
  slug: "prsten-moderna",
  permalink: "https://drvomartin.com/product/prsten-moderna/",
  status: "publish",
  type: "variable",
  price: "5300",
  regular_price: "5300",
  sale_price: "",
  stock_status: "instock",
  categories: [],
  variations: [101, 102, 103],
  attributes: [
    {
      id: 1,
      name: "Drvo",
      options: ["Ebony", "Maslina", "Orah"],
      variation: true,
    },
    {
      id: 2,
      name: "Veličine",
      options: ["48", "50", "52", "54"],
      variation: true,
    },
    {
      id: 3,
      name: "Žica",
      options: ["Bakar", "Mesing", "Bez žice"],
      variation: true,
    },
    {
      id: 4,
      name: "Boja smole",
      options: ["Crna", "Plava", "Bez Smole"],
      variation: true,
    },
    {
      id: 5,
      name: "Završni Premaz",
      options: ["Pčelinji vosak i laneno ulje", "Sjajni premaz"],
      variation: true,
    },
    {
      id: 6,
      name: "Ivica",
      options: ["Ravna", "Zaobljena"],
      variation: true,
    },
    {
      id: 7,
      name: "Boja Filter",
      options: ["zelena", "orah"],
      variation: false,
    },
    {
      id: 8,
      name: "Unutrašnje drvo",
      options: ["Američki orah", "Hrast"],
      variation: true,
    },
    {
      id: 9,
      name: "Drvo Deluxe",
      options: ["Ebony", "Zebrano", "Ne"],
      variation: true,
    },
    {
      id: 10,
      name: "Za Burme",
      options: ["DA", "Da", "NE", "Ne"],
      variation: true,
    },
  ],
};

const result = mapWooAttributes(product);

const cases = [
  {
    name: "Wood options",
    actual: result.woodTypes,
    expected: ["Ebony", "Maslina", "Orah"],
  },
  {
    name: "Ring sizes",
    actual: result.sizeOptions,
    expected: ["48", "50", "52", "54"],
  },
  {
    name: "Wire options",
    actual: result.wireOptions,
    expected: ["Bakar", "Mesing", "Bez žice"],
  },
  {
    name: "Resin colors",
    actual: result.resinColors,
    expected: ["Crna", "Plava", "Bez Smole"],
  },
  {
    name: "Finish options",
    actual: result.finishOptions,
    expected: ["Pčelinji vosak i laneno ulje", "Sjajni premaz"],
  },
  {
    name: "Edge options",
    actual: result.edgeOptions,
    expected: ["Ravna", "Zaobljena"],
  },
  {
    name: "Inner wood options",
    actual: result.innerWoodTypes,
    expected: ["Američki orah", "Hrast"],
  },
  {
    name: "Deluxe wood options",
    actual: result.deluxeWoodTypes,
    expected: ["Ebony", "Zebrano", "Ne"],
  },
  {
    name: "Wedding band options without duplicates",
    actual: result.weddingBandOptions,
    expected: ["DA", "NE"],
  },
];

for (const testCase of cases) {
  assert.deepEqual(testCase.actual, testCase.expected, testCase.name);

  console.log(`PASS: ${testCase.name}`);
}

assert.equal(result.attributes.length, 10);
console.log("PASS: Original attributes preserved");

assert.equal(result.attributes[0]?.isVariation, true);
console.log("PASS: Variable product attribute detected");

assert.equal(result.attributes[6]?.isVariation, false);
assert.equal(result.woodTypes.includes("zelena"), false);
console.log("PASS: Color filter is not a wood option");

const simpleProduct = mapWooAttributes({
  ...product,
  type: "simple",
  variations: [],
});

assert.equal(simpleProduct.attributes[0]?.isVariation, false);

console.log("PASS: Simple product variation protection");

const emptyProduct = mapWooAttributes({
  ...product,
  attributes: [],
});

assert.deepEqual(emptyProduct.woodTypes, []);
assert.deepEqual(emptyProduct.sizeOptions, []);

console.log("PASS: Product without attributes");

console.log(`\n${cases.length + 5}/${cases.length + 5} tests passed.`);
