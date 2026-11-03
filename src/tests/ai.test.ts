
import { askAI } from "../services/ai.js";
import process from "node:process";


async function testMemoryRecommendation() {
  const question = "Želim prsten sa dlakom svog psa.";

  console.log("Testing:", question);

  const result = await askAI(question);

  console.log("AI result:", result);


//Test 1: Da li je kolekcija ispravna?
  if (result.collection !== "Memory") {
    throw new Error(
      `Wrong collection: expected Memory, got ${result.collection}`
    );
  }

  console.log("PASS: Memory recommendation is correct");

  //Test 2: Da li odgovor pominje Memory?
  if (!result.reply.toLowerCase().includes("memory")) {
    throw new Error(
      `Reply does not mention Memory: ${result.reply}`
    );
  } 

  console.log("PASS: Reply mentions Memory");

  //Test 3: Da li odgovor preporucuje pogresnu kolekciju?
  if(
    result.reply.toLowerCase().includes("steel line") ||
    result.reply.toLowerCase().includes("bentwood")
  ) {
    throw new Error(
      `Reply recommends wrong collection: ${result.reply}`
    );
  } 

  console.log("PASS: Reply does not recommend wrong collection");

  //Test 4: Da li  je namera korisnika ispravna?
  if (result.intent !== "product_recommendation") {
    throw new Error(
      `Wrong intent: expected product_recommendation, got ${result.intent}`
    );
  }

  console.log("PASS: Intent is correct");
}



testMemoryRecommendation().catch((error) => {
  console.error("FAIL:", error.message);
  process.exitCode = 1;
});
