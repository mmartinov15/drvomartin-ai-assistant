
import { askAI } from "../services/ai.js";

async function testNegativeRequest() {
  const question =
    "Ne želim prsten sa dlakom psa. " +
    "Tražim običan drveni prsten.";

  console.log("Testing:", question);

  const result = await askAI(question);

  console.log("AI result:", result);

  const intentCorrect =
  result.intent === "product_recommendation";

if (intentCorrect) {
  console.log("PASS: Correct purchase intent");
} else {
  console.error(
    `FAIL: Expected product_recommendation, got ${result.intent}`
  );
  process.exitCode = 1;
}

  const wrongRecommendation =
    result.collection === "Memory" ||
    /preporučujemo memory/i.test(result.reply);

  if (wrongRecommendation) {
    console.error(
      "FAIL: AI recommends a rejected collection"
    );
    process.exitCode = 1;
  } else {
    console.log(
      "PASS: AI does not recommend Memory"
    );
  }
}

testNegativeRequest().catch((error) => {
  console.error("TEST ERROR:", error);
  process.exitCode = 1;
});
