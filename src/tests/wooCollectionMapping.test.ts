
import {
  mapWooCollection
} from "../services/wooCollectionMapping.js";

const cases = [
  {
    categories: [
      "Steel line prstenje sa drvetom",
      "Steel Line Memory prstenje"
    ],
    expected: "Memory"
  },
  {
    categories: [
      "Steel Line burme",
      "Steel Line burme sa ličnim uspomenama"
    ],
    expected: "Memory"
  },
  {
    categories: ["Prstenje", "Bentwood"],
    expected: "Bentwood"
  },
  {
    categories: ["Steel line prstenje sa drvetom"],
    expected: "Steel Line"
  },
  {
    categories: ["Nepoznata kategorija"],
    expected: "Other"
  }
];

for (const testCase of cases) {
  const result = mapWooCollection(testCase.categories);

  if (result !== testCase.expected) {
    throw new Error(
      `FAIL: Expected ${testCase.expected}, received ${result}`
    );
  }

  console.log(`PASS: ${testCase.expected}`);
}
