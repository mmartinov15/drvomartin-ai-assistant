
import {
  detectCollection,
  rejectsMemory,
} from "../services/productRules.js";


const testCases = [
  { question: "Prsten sa dlakom psa", expected: "Memory" },
  { question: "Prsten sa dlaku mačke", expected: "Memory" },
  { question: "Želim prsten sa kosom deteta", expected: "Memory" },
  { question: "Želim da sačuvam pesak", expected: "Memory" },
  { question: "Prsten sa perjem", expected: "Memory" },

  { question: "Prsten od čelika i drveta", expected: null },
  { question: "Kako se pravi Bentwood?", expected: null },
  { question: "Koliko košta dostava?", expected: null },
  { question: "Imate li zlatno prstenje?", expected: null },

  {
  question: "Ne želim prsten sa dlakom psa.",
  expected: "Memory",
},
{
  question: "Ne bih prsten sa kosom, već običan drveni.",
  expected: "Memory",
},
{
  question: "Bez dlake i drugih uspomena, molim.",
  expected: "Memory",
},
];


const rejectionTests = [
  {
    question: "Ne želim prsten sa dlakom psa.",
    expected: true,
  },
  {
    question: "Ne bih prsten sa kosom, već običan drveni.",
    expected: true,
  },
  {
    question: "Bez dlake i drugih uspomena, molim.",
    expected: true,
  },
  {
    question: "Želim prsten sa dlakom psa.",
    expected: false,
  },
  {
    question: "Da li pravite prsten sa kosom deteta?",
    expected: false,
  },
];

let rejectionPassed = 0;

for (const testCase of rejectionTests) {
  const actual = rejectsMemory(testCase.question);
  const success = actual === testCase.expected;

  console.log(
    `${success ? "PASS" : "FAIL"}: ${testCase.question}`
  );

  if (success) rejectionPassed++;
}

console.log(
  `\nRejection tests: ${rejectionPassed}/${rejectionTests.length}`
);

if (rejectionPassed !== rejectionTests.length) {
  process.exitCode = 1;
}


let passed = 0;

for (const testCase of testCases) {
  const actual = detectCollection(testCase.question);
  const success = actual === testCase.expected;

  console.log(
    `${success ? "PASS" : "FAIL"}: ${testCase.question}`
  );

  if (success) {
    passed++;
  }
}

console.log(`\nResults: ${passed}/${testCases.length}`);

if (passed !== testCases.length) {
  process.exitCode = 1;
}
