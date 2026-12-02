import assert from "node:assert/strict";

import {
  extractMaterials,
  extractMaterialsFromName,
} from "../services/materialExtractor.js";

const cases = [
  // Existing regression tests.
  {
    text: "Prsten od masline i ametista",
    expected: ["maslina", "ametist"],
  },
  {
    text: "Bentwood burme od ebanovine i mahagonija",
    expected: ["ebony", "mahagoni"],
  },
  {
    text: "Burme od tikovine i američkog oraha",
    expected: ["tikovina", "američki orah"],
  },
  {
    text: "Prsten od bele bukve",
    expected: ["bela bukva"],
  },
  {
    text: "Prsten od belog hrasta",
    expected: ["beli hrast"],
  },
  {
    text: "Prsten sa decijom kosom",
    expected: ["dečja kosa"],
  },
  {
    text: "Prsten sa dlakom ljubimca",
    expected: ["dlaka ljubimca"],
  },
  {
    text: "Prsten od nerdjajuceg celika i bresta",
    expected: ["nerđajući čelik", "brest"],
  },
  {
    text: "Bentwood prsten od oraha sa epoxy smolom",
    expected: ["orah", "epoxy smola"],
  },
  {
    text: "Prsten od bagrema sa bakarnom žicom",
    expected: ["bagrem", "bakar"],
  },
  {
    text: "Prsten sa tigrovim okom",
    expected: ["tigrovo oko"],
  },
  {
    text: "Ebony i ebanovina",
    expected: ["ebony"],
  },
  {
    text: "Prsten Moderna",
    expected: [],
  },
  {
    text: "Izbor prstena",
    expected: [],
  },
  {
    text: "Prsten od divlje trešnje",
    expected: ["divlja trešnja"],
  },

  // Extended Memory material tests.
  {
    text: "Prsten bez perja",
    expected: ["perje"],
  },
  {
    text: "Prsten sa perjem",
    expected: ["perje"],
  },
  {
    text: "Prsten sa perom",
    expected: ["perje"],
  },
  {
    text: "Želim da sačuvam pero",
    expected: ["perje"],
  },
  {
    text: "Prsten bez peska",
    expected: ["pesak"],
  },
  {
    text: "Prsten sa peskom",
    expected: ["pesak"],
  },
  {
    text: "Informacije o pesku",
    expected: ["pesak"],
  },
  {
    text: "Prsten bez dečje kose",
    expected: ["dečja kosa"],
  },
  {
    text: "Želim da sačuvam kosu deteta",
    expected: ["dečja kosa"],
  },
  {
    text: "Prsten sa dečijom kosom",
    expected: ["dečja kosa"],
  },
  {
    text: "Prsten bez dečije kose",
    expected: ["dečja kosa"],
  },
  {
    text: "Prsten bez dlake psa",
    expected: ["dlaka ljubimca"],
  },
  {
    text: "Prsten sa peskom i perjem",
    expected: ["pesak", "perje"],
  },
  {
    text: "Prsten sa dečjom kosom i dlakom ljubimca",
    expected: ["dečja kosa", "dlaka ljubimca"],
  },
];

for (const testCase of cases) {
  const result = extractMaterialsFromName(testCase.text);

  assert.deepEqual(result, testCase.expected, `Failed: ${testCase.text}`);

  console.log(`PASS: ${testCase.text}`);
}

const detailed = extractMaterials("Maslina i ametist");

assert.equal(detailed[0]?.type, "wood");
assert.equal(detailed[1]?.type, "crystal");

console.log("PASS: Material type classification");

console.log(`\n${cases.length + 1}/${cases.length + 1} tests passed.`);
