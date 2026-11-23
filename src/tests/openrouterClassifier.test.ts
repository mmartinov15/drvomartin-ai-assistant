import "dotenv/config";
import { classifyQuestion } from "../services/classifier.js";
import { error } from "node:console";

async function main(){
    const question = "Zelim prsten sa decijom kosom";

    console.log("Testing OpnRouter classifier..");
    console.log("Question:",question);

    const result = await classifyQuestion(question);
    console.log("Classification:",result);

    if(
        result.collection !== "Memory"||
        result.intent !== "product_recommendation"
    ){

        throw new Error("Classificaion test FAILED");
    }

    console.log("PASS:Open Router classification");

}

main().catch((error)=>{
    console.error("FAIL:",error);
    process.exitCode =1;
});