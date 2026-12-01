import { processCustomerQuestion } from "../services/pipeline.js";

const testCases = [
  {
    question: "Želim prsten sa dlakom svog psa.",
    expectedCollection: "Memory",
    expectedIntent: "product_recommendation",
  },
  {
    question: "Tražim prsten od čelika i drveta.",
    expectedCollection: "Steel Line",
    expectedIntent: "product_recommendation",
  },
  {
    question: "Želim prsten od savijenog drveta.",
    expectedCollection: "Bentwood",
    expectedIntent: "product_recommendation",
  },
  {
    question: "Ne želim prsten sa dlakom psa. Tražim običan drveni prsten.",
    expectedCollection: "Other",
    expectedIntent: "product_recommendation",
  },
];

async function runTests() {
  let passed = 0;

  for (const testCase of testCases) {
    console.log("\nQuestion:", testCase.question);

    try {
      const result = await processCustomerQuestion(testCase.question);

      console.log("Classification:", result.classification);
      console.log("Reply:", result.reply);

      const collectionCorrect =
        result.classification.collection === testCase.expectedCollection;

      const intentCorrect =
        result.classification.intent === testCase.expectedIntent;

      const replyValid = result.reply.trim().length > 0;

      const rejectsMemory = /ne želim.*dlakom/iu.test(testCase.question);

      const respectsRejection =
        !rejectsMemory || !/\bmemory\b/iu.test(result.reply);

      const success =
        collectionCorrect && intentCorrect && replyValid && respectsRejection;

      console.log(success ? "PASS" : "FAIL");

      if (!success) {
        console.log("Expected collection:", testCase.expectedCollection);
        console.log("Expected intent:", testCase.expectedIntent);
      }

      if (success) passed++;
    } catch (error) {
      console.error("FAIL:", error);
    }
  }

  console.log(`\nResults: ${passed}/${testCases.length}`);

  if (passed !== testCases.length) {
    process.exitCode = 1;
  }
}

runTests().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

const catalogResult = await processCustomerQuestion(
  "Tražim Steel Line prsten od čelika, masline i ametista.",
);

console.table(
  catalogResult.matchedProducts.map((match) => ({
    product: match.product.name,
    score: match.score,
  })),
);

const bestProduct = catalogResult.matchedProducts[0];

if (
  !bestProduct ||
  bestProduct.product.id !== "demo-steel-002" ||
  bestProduct.score !== 5 ||
  !["nerđajući čelik", "maslina", "ametist"].every((material) =>
    bestProduct.matchedTerms.includes(material),
  )
) {
  throw new Error("FAIL: Pipeline did not select the expected catalog product");
}

console.log("PASS: Pipeline catalog matching");

const negativePreferenceResult = await processCustomerQuestion(
  "Ne želim prsten sa dlakom psa. Tražim običan drveni prsten.",
);

if (
  negativePreferenceResult.matchedProducts.some(
    (match) =>
      match.product.collection === "Memory" ||
      match.product.productFeatures?.includes("memory") === true,
  )
) {
  throw new Error("FAIL: Memory product recommended despite rejection");
}

console.log("PASS: Memory rejection filtering");

const materialExclusionResult = await processCustomerQuestion(
  "Želim Memory prsten sa kosom, ali bez dlake ljubimca.",
);

const containsPetHair = materialExclusionResult.matchedProducts.some((match) =>
  match.product.materials.includes("dlaka ljubimca"),
);

if (containsPetHair) {
  throw new Error("FAIL: Product with excluded material was returned");
}

console.log("PASS: Specific material exclusion");

const noMatchResult = await processCustomerQuestion(
  "Želim prsten sa dečjom kosom.",
  { catalog: [] },
);

if (noMatchResult.matchedProducts.length !== 0) {
  throw new Error("FAIL: Expected no matching products");
}

if (
  !noMatchResult.reply.includes("Nisam pronašao proizvod") ||
  noMatchResult.reply.includes("7.000 RSD") ||
  noMatchResult.reply.includes("demo-")
) {
  throw new Error("FAIL: Invalid no-match response");
}

console.log("PASS: No-match response safety");
