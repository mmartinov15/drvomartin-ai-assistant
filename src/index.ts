import { askAI } from "./services/ai.js";
import process from "node:process";

const projectName: string = "drvomARTin AI Shopping Assistant";

const environment: string = "development";

const aiConnected: boolean = false;

console.log(`Starting ${projectName}...`);
console.log(`Environment: ${environment}`);
console.log(`AI integration: ${aiConnected ? "connected" : "not connected"}`);

async function main() {
  const question = "Želim prsten sa dlakom svog psa.";

  console.log(`Pitanje: ${question}`);
  console.log("AI: Razmišljam...");

  try {
    console.time("AI response time");
    const answer = await askAI(question);
    console.timeEnd("AI response time");
    console.log(JSON.stringify(answer, null, 2));

    console.log("-------------------------");
    console.log("Preporučena kolekcija:", answer.collection);
    console.log("Namena:", answer.intent);
    console.log("Pouzdanost (procena modela):", answer.confidence);
    console.log("Odgovor AI:", answer.reply);

  } catch (error) {
    console.error("Test nije uspeo :", error);
    process.exit(1);
  }
}

main();