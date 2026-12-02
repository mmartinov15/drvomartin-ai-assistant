import { extractNegativePreferences } from "../services/negativePreferences.js";

const testCases = [
  {
    question: "Ne želim Memory prsten.",
    expectedCollections: ["Memory"],
    expectedMaterials: [],
    expectedFeatures: ["memory"],
  },
  {
    question: "Želim Memory prsten sa kosom, ali bez dlake ljubimca.",
    expectedCollections: [],
    expectedMaterials: ["dlaka ljubimca"],
    expectedFeatures: [],
  },
  {
    question: "Tražim prsten bez čelika.",
    expectedCollections: [],
    expectedMaterials: ["nerđajući čelik"],
    expectedFeatures: [],
  },
  {
    question: "Ne želim ametist.",
    expectedCollections: [],
    expectedMaterials: ["ametist"],
    expectedFeatures: [],
  },
  {
    question: "Hoću drvo, ali ne maslinu.",
    expectedCollections: [],
    expectedMaterials: ["maslina"],
    expectedFeatures: [],
  },
  {
    question: "Želim prsten od čelika i masline.",
    expectedCollections: [],
    expectedMaterials: [],
    expectedFeatures: [],
  },
  {
    question: "Želim čelični prsten, ali ne Memory.",
    expectedCollections: ["Memory"],
    expectedMaterials: [],
    expectedFeatures: ["memory"],
  },
  {
    question: "Ne želim prsten sa ličnim uspomenama.",
    expectedCollections: ["Memory"],
    expectedMaterials: [],
    expectedFeatures: ["memory"],
  },
  {
    question: "Želim Memory prsten bez dlake ljubimca.",
    expectedCollections: [],
    expectedMaterials: ["dlaka ljubimca"],
    expectedFeatures: [],
  },
  {
    question: "Zelim celicni prsten, ali ne Memory.",
    expectedCollections: ["Memory"],
    expectedMaterials: [],
    expectedFeatures: ["memory"],
  },
  {
    question: "Želim prsten bez oraha i ametista.",
    expectedCollections: [],
    expectedMaterials: ["orah", "ametist"],
    expectedFeatures: [],
  },
  {
    question: "Želim prsten bez bakra.",
    expectedCollections: [],
    expectedMaterials: ["bakar"],
    expectedFeatures: [],
  },
  {
    question: "Želim prsten bez epoxy smole.",
    expectedCollections: [],
    expectedMaterials: ["epoxy smola"],
    expectedFeatures: ["epoxy"],
  },
  {
    question: "Želim prsten bez žice.",
    expectedCollections: [],
    expectedMaterials: [],
    expectedFeatures: ["wire"],
  },
  {
    question: "Želim prsten bez kristala.",
    expectedCollections: [],
    expectedMaterials: [],
    expectedFeatures: ["crystal"],
  },
  {
    question: "Ne želim Bentwood.",
    expectedCollections: ["Bentwood"],
    expectedMaterials: [],
    expectedFeatures: [],
  },
  {
    question: "Ne želim Steel Line.",
    expectedCollections: ["Steel Line"],
    expectedMaterials: [],
    expectedFeatures: [],
  },
  {
    question: "Želim prsten od oraha, ne od masline.",
    expectedCollections: [],
    expectedMaterials: ["maslina"],
    expectedFeatures: [],
  },
  {
    question: "Ne želim prsten sa ametistom.",
    expectedCollections: [],
    expectedMaterials: ["ametist"],
    expectedFeatures: [],
  },
  {
    question: "Želim Memory sa dečjom kosom, ali bez peska.",
    expectedCollections: [],
    expectedMaterials: ["pesak"],
    expectedFeatures: [],
  },
  {
    question: "Želim prsten bez američkog oraha.",
    expectedCollections: [],
    expectedMaterials: ["američki orah"],
    expectedFeatures: [],
  },
  {
    question: "Ne želim ametist, želim tirkiz.",
    expectedCollections: [],
    expectedMaterials: ["ametist"],
    expectedFeatures: [],
  },
];

for (const testCase of testCases) {
  const result = extractNegativePreferences(testCase.question);

  const collectionsMatch =
    JSON.stringify(result.excludedCollections) ===
    JSON.stringify(testCase.expectedCollections);

  const materialsMatch =
    JSON.stringify(result.excludedMaterials) ===
    JSON.stringify(testCase.expectedMaterials);

  const featuresMatch =
    JSON.stringify(result.excludedFeatures) ===
    JSON.stringify(testCase.expectedFeatures);

  if (!collectionsMatch || !materialsMatch || !featuresMatch) {
    console.error("Question:", testCase.question);
    console.error("Expected:", testCase);
    console.error("Received:", result);

    throw new Error("FAIL: Negative preferences");
  }

  console.log("PASS:", testCase.question);
}

console.log("PASS: All negative preference tests");
