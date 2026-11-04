export interface EvalCase{
    id:number;
    question:string;
    expectedCollection:"Memory" | "Steel Line" | "Bentwood" | "Other";
    expectedIntent: "product_recommendation" | "product_question" | "unknown" | "other";

}

export const evaluationDataset:EvalCase[] = [
    {
        id:1,
        question:"Želim prsten sa dlakom svog psa.",
        expectedCollection:"Memory",
        expectedIntent:"product_recommendation",
    },
    {
        id:2,
        question: "Možete li napraviti prsten sa kosom deteta?",
        expectedCollection:"Memory",
        expectedIntent:"product_question",
    },
    {
        id:3,
        question:"Želim da sačuvam malo peska sa putovanja u prstenu. ",
        expectedCollection:"Memory",
        expectedIntent:"product_recommendation",
    },
    {
        id:4,
        question:"Tražim prsten od nerđajućeg čelika i drveta.",
        expectedCollection:"Steel Line",
        expectedIntent:"product_recommendation",
    },
    {
        id:5,
        question:"Šta je Steel Line kolekcija?",
        expectedCollection:"Steel Line",
        expectedIntent:"product_question",
    },
    {
        id:6,
        question:"Želim prsten napravljen savijanjem drveta.",
        expectedCollection:"Bentwood",
        expectedIntent:"product_recommendation",
    },
    {
        id:7,
        question:"Kako se izrađuje Bentwood prsten?",
        expectedCollection:"Bentwood",
        expectedIntent:"product_question",
    },  
    {
        id:8,
        question:"Koliko košta dostava za Nemačku?",
        expectedCollection:"Other",
        expectedIntent:"other",
    },
    {
        id:9,
        question:"Da li imate prstenje od zlata?",
        expectedCollection:"Other",
        expectedIntent:"product_question",
    },
    {
        id:10,
        question:"Koje je vaše radno vreme?",
        expectedCollection:"Other",
        expectedIntent:"other",
    },
];

