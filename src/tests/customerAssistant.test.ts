import assert from "node:assert/strict";
import { answerCustomer }  from "../services/customerAssistant.js";

async function runTests() {
    const failedPipeline = async():Promise<never>=>{
    throw new Error("WooCommerce API request failed: HTTP 500");
    };

    const result = await answerCustomer(
        "Zelim drveni prsten",
        failedPipeline,
    );

    assert.equal(result.success, false);
    assert.match(result.reply,/Trenutno ne mogu da proverim/);
    assert.doesNotMatch(result.reply,/HTTP 500|API request failed/);


    console.log("PASS: Safe customer fasing API error");
    
}

runTests().catch((error)=>{
    console.error("FAIL: ",error);
    process.exitCode = 1;
});