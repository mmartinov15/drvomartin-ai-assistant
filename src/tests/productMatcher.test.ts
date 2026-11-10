import {findMatchingProducts} from "../services/productMatcher.js";



// const steelRegex = new RegExp(
//   "(?:^|[^\\p{L}])čelika(?!\\p{L})",
//   "u"
// );

// console.log("Steel regex:", steelRegex);

// console.log(
//   "Steel match:",
//   steelRegex.test("tražim prsten od čelika, maslinovog drveta")
// );



const question =
"Trazim prsten od celika, maslinovog drveta i ametista.";

const matches = findMatchingProducts(question);

console.table(
    matches.map((match) => ({
        product:match.product.name,
        score: match.score,
        matchedTerms: match.matchedTerms.join(", ")
    }))
);

const bestMatch = matches[0];

if(
    !bestMatch ||
    bestMatch.product.id !== "demo-steel-002" 
){
    throw new Error(
        "Fail: Incorect best product match"
    );
}


const expectedMaterials = [
  "nerđajući čelik",
  "maslina",
  "ametist"
];

const allMaterialsMatched = expectedMaterials.every(
  (material) => bestMatch.matchedTerms.includes(material)
);

if (!allMaterialsMatched) {
  throw new Error(
    `FAIL: Expected materials ${expectedMaterials.join(", ")}, ` +
    `received ${bestMatch.matchedTerms.join(", ")}`
  );
}

if (bestMatch.score !== 5) {
  throw new Error(
    `FAIL: Expected ranking score 5, received ${bestMatch.score}`
  );
}



console.log("PASS: Correct product selected");


const steelMatches = findMatchingProducts(
  "Tražim prsten od čelika, masline i ametista.",
  { collection: "Steel Line" }
);

if (
  steelMatches.length !== 2 ||
  steelMatches.some(
    (match) => match.product.collection !== "Steel Line"
  )
) {
  throw new Error("FAIL: Collection filtering");
}

console.log("PASS: Collection filtering");

const withoutMemory = findMatchingProducts(
  "Tražim prsten od čelika, ali bez dlake ljubimca.",
  { excludedMaterials: ["dlaka ljubimca"] }
);

if (
  withoutMemory.some(
    (match) => match.product.collection === "Memory"
  )
) {
  throw new Error("FAIL: Excluded material filtering");
}

console.log("PASS: Excluded material filtering");

const strongMatches = findMatchingProducts(
  "Tražim prsten od celika, maslinovog drveta i ametista.",
  { minScore: 2 }
);


if (
  strongMatches.length !== 1 ||
  strongMatches[0]?.product.id !== "demo-steel-002"
) {
  throw new Error("FAIL: Minimum score filtering");
}


console.log("PASS: Minimum score filtering");
