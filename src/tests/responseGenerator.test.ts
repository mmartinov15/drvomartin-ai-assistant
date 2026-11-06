
import { generateResponse } from "../services/responseGenerator.js";
import type { Classification } from "../schemas/classification.js";

const question = "Želim prsten sa dlakom svog psa.";

const classification: Classification = {
  intent: "product_recommendation",
  collection: "Memory",
  confidence: 0.95
};

async function runTest() {
  console.log("Question:", question);
  console.log("Classification:", classification);

  const reply = await generateResponse(
    question,
    classification
  );

  console.log("\nGenerated reply:");
  console.log(reply);

  if (!reply.trim()) {
    throw new Error("FAIL: Empty response");
  }

  console.log("\nPASS: Response generated successfully");
}

runTest().catch((error: unknown) => {
  console.error("FAIL:", error);
  process.exitCode = 1;
});
