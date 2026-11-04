
import { askAI } from "../src/services/ai.js";
import { evaluationDataset } from "./dataset.js";
import { holdoutDataset } from "./holdout.js";

const mode = process.argv[2] ?? "development";

if (mode !== "development" && mode !== "holdout") {
  throw new Error(
    "Invalid mode. Use development or holdout."
  );
}

const dataset =
  mode === "holdout"
    ? holdoutDataset
    : evaluationDataset;

console.log(`Evaluation mode: ${mode}`);
console.log(`Number of test cases: ${dataset.length}`);

async function runEvaluation() {
  console.log("Starting AI Evaluation...\n");

  const results = [];

  for (const testCase of dataset) {
    const startTime = performance.now();

    try {
      const response = await askAI(testCase.question);

      const latency = Math.round(
        performance.now() - startTime
      );

      const collectionCorrect =
        response.collection === testCase.expectedCollection;

      const intentCorrect =
        response.intent === testCase.expectedIntent;

      results.push({
        id: testCase.id,
        collection: collectionCorrect ? "PASS" : "FAIL",
        intent: intentCorrect ? "PASS" : "FAIL",
        latency: `${latency} ms`,
        expectedCollection: testCase.expectedCollection,
        actualCollection: response.collection,
        expectedIntent: testCase.expectedIntent,
        actualIntent: response.intent,
      });

      console.log(
        `Test ${testCase.id}: ` +
        `Collection ${collectionCorrect ? "PASS" : "FAIL"}, ` +
        `Intent ${intentCorrect ? "PASS" : "FAIL"}`
      );

    } catch (error) {
      const latency = Math.round(
        performance.now() - startTime
      );

      results.push({
        id: testCase.id,
        collection: "ERROR",
        intent: "ERROR",
        latency: `${latency} ms`,
        expectedCollection: testCase.expectedCollection,
        actualCollection: "ERROR",
        expectedIntent: testCase.expectedIntent,
        actualIntent: "ERROR",
      });

      console.error(
        `Test ${testCase.id} failed:`,
        error
      );
    }
  }

  console.log("\nEvaluation Results:");
  console.table(results);

  const failedTests = results.filter(
    (result)=>
      result.collection !== "PASS" || 
    result.intent !== "PASS" 
  );

  console.log("/nfailed Tests:");
  console.table(failedTests);

  const total = results.length;

  const collectionPassed = results.filter(
    (r) => r.collection === "PASS"
  ).length;

  const intentPassed = results.filter(
    (r) => r.intent === "PASS"
  ).length;

  console.log("\nSummary:");
  console.log(
    `Collection Accuracy: ${((collectionPassed / total) * 100).toFixed(1)}%`
  );
  console.log(
    `Intent Accuracy: ${((intentPassed / total) * 100).toFixed(1)}%`
  );
}

runEvaluation().catch(console.error);
