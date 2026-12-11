import { classifyQuestion } from "../services/classifier.js";

async function runTest() {
  const question =
    "Ne želim prsten sa dlakom psa. " + "Tražim običan drveni prsten.";

  const result = await classifyQuestion(question);

  console.log("Classification:", result);

  const intentCorrect = result.intent === "product_recommendation";

  // A plain wooden ring is a Bentwood ring; "Other" is also acceptable.
  const collectionCorrect = ["Other", "Bentwood"].includes(result.collection);

  console.log(`${intentCorrect ? "PASS" : "FAIL"}: Intent`);

  console.log(`${collectionCorrect ? "PASS" : "FAIL"}: Collection`);

  if (!intentCorrect || !collectionCorrect) {
    process.exitCode = 1;
  }
}

runTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
