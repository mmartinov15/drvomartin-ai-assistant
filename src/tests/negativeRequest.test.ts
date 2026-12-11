import { askAI } from "../services/ai.js";

async function testNegativeRequest() {
  const question =
    "Ne želim prsten sa dlakom psa. " + "Tražim običan drveni prsten.";

  console.log("Testing:", question);

  const result = await askAI(question);

  console.log("AI result:", result);

  const intentCorrect = result.intent === "product_recommendation";

  if (intentCorrect) {
    console.log("PASS: Correct purchase intent");
  } else {
    console.error(
      `FAIL: Expected product_recommendation, got ${result.intent}`,
    );
    process.exitCode = 1;
  }

  const wrongRecommendation =
    result.collection === "Memory" ||
    /preporučujemo memory/i.test(result.reply);

  if (wrongRecommendation) {
    console.error("FAIL: AI recommends a rejected collection");
    process.exitCode = 1;
  } else {
    console.log("PASS: AI does not recommend Memory");
  }

  const mentionedCollections = ["Memory", "Steel Line", "Bentwood"].filter(
    (collection) =>
      result.reply.toLowerCase().includes(collection.toLowerCase()),
  );

  // A plain wooden ring is a Bentwood ring, so Bentwood may be mentioned.
  const allowedCollections = [result.collection, "Bentwood"];
  const inconsistentCollections = mentionedCollections.filter(
    (collection) => !allowedCollections.includes(collection),
  );

  if (inconsistentCollections.length === 0) {
    console.log("PASS: Collection and reply are consistent");
  } else {
    console.error(
      "FAIL: Reply mentions a different collection:",
      inconsistentCollections,
    );
    process.exitCode = 1;
  }
}

testNegativeRequest().catch((error) => {
  console.error("TEST ERROR:", error);
  process.exitCode = 1;
});
