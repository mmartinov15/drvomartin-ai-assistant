
import { classifyQuestion } from "../src/services/classifier.js";
import { evaluationDataset } from "./dataset.js";

let intentPassed = 0;
let collectionPassed = 0;

const results = [];

for (const testCase of evaluationDataset) {
  const result = await classifyQuestion(testCase.question);

  const intentCorrect =
    result.intent === testCase.expectedIntent;

  const collectionCorrect =
    result.collection === testCase.expectedCollection;

  if (intentCorrect) intentPassed++;
  if (collectionCorrect) collectionPassed++;

  results.push({
    id: testCase.id,
    question: testCase.question,
    expectedIntent: testCase.expectedIntent,
    actualIntent: result.intent,
    intentCorrect,
    expectedCollection: testCase.expectedCollection,
    actualCollection: result.collection,
    collectionCorrect,
  });
}

console.table(results);

console.log("\nCLASSIFIER EVALUATION");
console.log(
  `Intent accuracy: ${intentPassed}/${evaluationDataset.length}`
);
console.log(
  `Collection accuracy: ${collectionPassed}/${evaluationDataset.length}`
);
