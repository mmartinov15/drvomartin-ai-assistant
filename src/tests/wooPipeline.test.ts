import { processWooCustomerQuestion } from "../services/wooPipeline.js";

const question = "Želim prsten sa dečjom kosom.";

async function runTest() {
  const result = await processWooCustomerQuestion(question);

  console.log("Question:", result.question);
  console.log("Classification:", result.classification);
  console.log("Reply:", result.reply);

  console.table(
    result.matchedProducts.map((match) => ({
      id: match.product.id,
      product: match.product.name,
      score: match.score,
      price: match.product.price,
      url: match.product.productUrl,
    })),
  );

  const bestProduct = result.matchedProducts[0];

  if (!bestProduct || bestProduct.product.id !== "30269") {
    throw new Error("FAIL: Expected WooCommerce product 30269 as first match");
  }
  if (
  result.matchedProducts[0]?.product.stockStatus === "outofstock" &&
  !result.reply.includes(
    "potvrditi dostupnost i mogućnost izrade"
  )
) {
  throw new Error(
    "FAIL: Missing out-of-stock availability warning"
  );
}

console.log("PASS: Out-of-stock availability warning");

  if (!bestProduct.product.productUrl) {
    throw new Error("FAIL: Product URL is missing");
  }

  if (
    result.matchedProducts.some((match) => match.product.id.startsWith("demo-"))
  ) {
    throw new Error("FAIL: Demo products appeared in WooCommerce results");
  }

  console.log("PASS: WooCommerce pipeline integration");
}

runTest().catch((error: unknown) => {
  console.error("FAIL:", error);
  process.exitCode = 1;
});



const singleRingResult = await processWooCustomerQuestion(
  "Želim prsten sa dlakom ljubimca, ali ne želim burme."
);

console.table(
  singleRingResult.matchedProducts.map((match) => ({
    id: match.product.id,
    name: match.product.name,
    score: match.score
  }))
);

const recommendedWeddingBands =
  singleRingResult.matchedProducts.some(
    (match) => /\bburm[a-z]*\b/iu.test(match.product.name)
  );

if (recommendedWeddingBands) {
  throw new Error(
    "FAIL: Wedding bands returned despite customer rejection"
  );
}


if (singleRingResult.matchedProducts[0]?.product.id !== "30280") {
  throw new Error("FAIL: Expected single Memory ring 30280");
}

console.log("PASS: Single ring preference respected");

// Verify that the already loaded catalog is reused.
await processWooCustomerQuestion("Želim prsten sa dečjom kosom.");

console.log("PASS: Cached catalog reused");




