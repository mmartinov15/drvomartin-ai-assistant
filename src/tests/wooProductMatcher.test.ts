
import { fetchWooProducts } from "../services/woocommerceClient.js";
import { mapWooProduct } from "../services/wooProductMapper.js";
import { findMatchingProducts } from "../services/productMatcher.js";

const wooProducts = await fetchWooProducts(1, 20);

const catalog = wooProducts
  .filter((product) => product.stock_status === "instock")
  .map(mapWooProduct)
  .filter((product) => product !== null);

console.log(`Loaded ${catalog.length} WooCommerce products`);


const targetProduct = catalog.find(
  (product) => product.id === "30269"
);

console.log("\nTarget product:", targetProduct ?? "NOT FOUND");

const diagnosticMatches = findMatchingProducts(
  "Želim prsten sa dečjom kosom",
  { catalog, minScore: 0 }
);

console.log(
  "\nDiagnostic matches:",
  diagnosticMatches
    .filter((match) => match.product.id === "30269")
    .map((match) => ({
      id: match.product.id,
      score: match.score,
      matchedTerms: match.matchedTerms
    }))
);


if (catalog.length === 0) {
  throw new Error("FAIL: WooCommerce catalog is empty");
}

const cases = [
  {
    question: "Želim prsten sa dečjom kosom",
    expectedId: "30269"
  },
  {
    question: "Tražim prsten sa dlakom ljubimca",
    expectedId: "30280"
  },
  {
    question: "Želim prsten od amaranta i tikovine",
    expectedId: "30263"
  }
];

for (const testCase of cases) {
  const matches = findMatchingProducts(
    testCase.question,
    { catalog }
  );

  console.log(`\nQuestion: ${testCase.question}`);

  console.table(
    matches.slice(0, 5).map((match) => ({
      id: match.product.id,
      product: match.product.name,
      score: match.score,
      matchedTerms: match.matchedTerms.join(", ")
    }))
  );

  const found = matches.some(
    (match) => match.product.id === testCase.expectedId
  );

  if (!found) {
    throw new Error(
      `FAIL: Expected product ${testCase.expectedId} not found`
    );
  }

  console.log(`PASS: Product ${testCase.expectedId} found`);
}
