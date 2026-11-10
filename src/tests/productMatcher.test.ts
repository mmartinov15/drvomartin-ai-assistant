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

if(bestMatch.score !== 3){
    throw new Error(
        `Fail : Expected score 3, received ${bestMatch.score}`
    );
}


console.log("PASS: Correct product selected");