const projectName: string = "drvomARTin AI Shopping Assistant";

const environment: string = "development";

const aiConnected: boolean = false;

console.log(`Starting ${projectName}...`);
console.log(`Environment: ${environment}`);
console.log(`AI integration: ${aiConnected ? "connected" : "not connected"}`);

import { askAI } from "./services/ai.js";

async function main() {
  const question = "Želim prsten sa dlakom svog psa.";

  console.log("drvomARTin AI Shopping Assistant");
  console.log(`Kupac: ${question}`);

  try {
    console.time("AI response time");
    const answer = await askAI(question);
    console.timeEnd("AI response time");
    console.log(`AI: ${answer}`);
  } catch (error) {
    console.error("Greška:", error);
  }
}

main();