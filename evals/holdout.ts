import type { EvalCase } from "./dataset.js";

export const holdoutDataset: EvalCase[] = [
  {
    id: 11,
    question: "Da li mogu da sačuvam dlaku mačke u prstenu?",
    expectedCollection: "Memory",
    expectedIntent: "product_question",
  },
  {
    id: 12,
    question: "Tražim burmu sa čeličnom osnovom i drvetom.",
    expectedCollection: "Steel Line",
    expectedIntent: "product_recommendation",
  },
  {
    id: 13,
    question: "Šta znači tehnika savijanja drveta?",
    expectedCollection: "Bentwood",
    expectedIntent: "product_question",
  },
  {
    id: 14,
    question: "Želeo bih prsten sa malo suvog cveća.",
    expectedCollection: "Memory",
    expectedIntent: "product_recommendation",
  },
  {
    id: 15,
    question: "Imate li prsten sa dijamantom?",
    expectedCollection: "Other",
    expectedIntent: "product_question",
  },
  {
    id: 16,
    question: "Da li šaljete porudžbine u Austriju?",
    expectedCollection: "Other",
    expectedIntent: "other",
  },
  {
    id: 17,
    question: "Želim drveni prsten izrađen od savijenih slojeva.",
    expectedCollection: "Bentwood",
    expectedIntent: "product_recommendation",
  },
  {
    id: 18,
    question:
      "Možete li mi objasniti razliku između čelika i drveta u Steel Line prstenu?",
    expectedCollection: "Steel Line",
    expectedIntent: "product_question",
  },
  {
    id: 19,
    question: "Koliko traje izrada prstena?",
    expectedCollection: "Other",
    expectedIntent: "other",
  },
  {
    id: 20,
    question: "Želim prsten sa perjem svog ljubimca.",
    expectedCollection: "Memory",
    expectedIntent: "product_recommendation",
  },
];
