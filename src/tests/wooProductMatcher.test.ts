import { fetchWooProducts } from "../services/woocommerceClient.js";
import { mapWooProduct } from "../services/wooProductMapper.js";
import { findMatchingProducts } from "../services/productMatcher.js";

const wooProducts = await fetchWooProducts(1, 20);

// Memory rings (hair, fur) are intentionally out of stock: they are made on
// request after contact, so the matcher must still find them.
const catalog = wooProducts
  .map(mapWooProduct)
  .filter((product) => product !== null);

console.log(`Loaded ${catalog.length} WooCommerce products`);

const targetProduct = catalog.find((product) => product.id === "30269");

console.log("\nTarget product:", targetProduct ?? "NOT FOUND");

if (catalog.length === 0) {
  throw new Error("FAIL: WooCommerce catalog is empty");
}

const cases = [
  {
    question: "Želim prsten sa dečjom kosom",
    expectedId: "30269",
    memory: true,
  },
  {
    question: "Tražim prsten sa dlakom ljubimca",
    expectedId: "30280",
    memory: true,
  },
  {
    question: "Želim prsten od amaranta i tikovine",
    expectedId: "30263",
  },
  {
    question: "Želim burme sa dlakom ljubimca",
    expectedId: "30275",
    memory: true,
  },
];

for (const testCase of cases) {
  // Memory products are shown only when the classifier asks for them
  // (productFeatures: ["memory"]), the same way the pipeline calls the matcher.
  const matches = findMatchingProducts(testCase.question, {
    catalog,
    ...("memory" in testCase && testCase.memory
      ? { productFeatures: ["memory" as const] }
      : {}),
  });

  console.log(`\nQuestion: ${testCase.question}`);

  console.table(
    matches.slice(0, 5).map((match) => ({
      id: match.product.id,
      product: match.product.name,
      score: match.score,
      matchedTerms: match.matchedTerms.join(", "),
    })),
  );

  const firstMatch = matches[0];

  if (firstMatch?.product.id !== testCase.expectedId) {
    throw new Error(
      `FAIL: Expected first product ${testCase.expectedId}, ` +
        `received ${firstMatch?.product.id ?? "none"}`,
    );
  }

  console.log(`PASS: Correct first product ${testCase.expectedId}`);

  const found = matches.some(
    (match) => match.product.id === testCase.expectedId,
  );

  if (!found) {
    throw new Error(`FAIL: Expected product ${testCase.expectedId} not found`);
  }

  console.log(`PASS: Product ${testCase.expectedId} found`);
}
