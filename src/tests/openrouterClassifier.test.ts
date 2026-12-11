import "dotenv/config";
import { classifyQuestion } from "../services/classifier.js";
import { error } from "node:console";

async function main() {
  const question = "Zelim prsten sa decijom kosom";

  console.log("Testing OpnRouter classifier..");
  console.log("Question:", question);

  const result = await classifyQuestion(question);
  console.log("Classification:", result);

  if (
    result.collection !== "Steel Line" ||
    result.intent !== "product_recommendation" ||
    result.productType !== "ring" ||
    // The matcher needs "memory" in productFeatures or purposes; the model
    // does not always fill both, so either one is enough.
    !(result.productFeatures.includes("memory") ||
      result.purposes.includes("memory"))
  ) {
    throw new Error("Classification test FAILED");
  }

  console.log("PASS:Open Router classification");
}

main().catch((error) => {
  console.error("FAIL:", error);
  process.exitCode = 1;
});
