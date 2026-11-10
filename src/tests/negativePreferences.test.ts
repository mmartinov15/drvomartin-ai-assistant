

import {
  extractNegativePreferences
} from "../services/negativePreferences.js";


const testCases = [
  {
    question: "Ne želim Memory prsten.",
    expectedCollections: ["Memory"],
    expectedMaterials: []
  },
  {
    question: "Želim Memory prsten sa kosom, ali bez dlake ljubimca.",
    expectedCollections: [],
    expectedMaterials: ["dlaka ljubimca"]
  },
  {
    question: "Tražim prsten bez čelika.",
    expectedCollections: [],
    expectedMaterials: ["nerđajući čelik"]
  },
  {
    question: "Ne želim ametist.",
    expectedCollections: [],
    expectedMaterials: ["ametist"]
  },
  {
    question: "Hoću drvo, ali ne maslinu.",
    expectedCollections: [],
    expectedMaterials: ["maslina"]
  },
  {
    question: "Želim prsten od čelika i masline.",
    expectedCollections: [],
    expectedMaterials: []
  }
];

for (const testCase of testCases) {
  const result = extractNegativePreferences(
    testCase.question
  );

  const collectionsMatch =
    JSON.stringify(result.excludedCollections) ===
    JSON.stringify(testCase.expectedCollections);

  const materialsMatch =
    JSON.stringify(result.excludedMaterials) ===
    JSON.stringify(testCase.expectedMaterials);

  if (!collectionsMatch || !materialsMatch) {
    console.error("Question:", testCase.question);
    console.error("Expected:", testCase);
    console.error("Received:", result);

    throw new Error("FAIL: Negative preferences");
  }

  console.log("PASS:", testCase.question);
}

console.log("PASS: All negative preference tests");
