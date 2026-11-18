import { productRecommendationCases } from "./productRecommendationCases.js";
import { processWooCustomerQuestion } from "../src/services/wooPipeline.js";
import { error } from "node:console";

async function runEvals() {
    let passed = 0;

    for (const testCase of productRecommendationCases) {
        try {
            const result = await processWooCustomerQuestion(testCase.question);
            const actualProductId = result.matchedProducts[0]?.product.id ?? null;

            const success = actualProductId === testCase.expectedProductId;

            if (success) passed++;

            console.log({
                id: testCase.id,
                expected: testCase.expectedProductId,
                actual: actualProductId,
                result: success ? "PASS" : "FAIL",
            });

           if (testCase.id === "EVAL-002" || testCase.id === "EVAL-003") {

                console.log(`DEBUG ${testCase.id}:`, {
                    classification: result.classification,
                    matchedProducts: result.matchedProducts.map((match) => ({
                        id: match.product.id,
                        name: match.product.name,
                        score: match.score,
                    })),
                    reply: result.reply,
                });
            }

        } catch (error) {
            console.error({
                id: testCase.id,
                result: "ERROR",
                error: error instanceof Error ? error.message : String(error),
            });
        }
    }

    const total = productRecommendationCases.length;
    const accuracy = total === 0 ? 0 : (passed / total) * 100;

    console.log("\nEvaluation Results");
    console.log(`Passed: ${passed}/${total}`);
    console.log(`Top-1 Accuracy: ${accuracy.toFixed(1)}%`);

    if (passed !== total) {
        process.exitCode = 1;

    }

}

runEvals().catch((error) => {
    console.error("Evaluation failed:", error);
    process.exitCode = 1;
});

