
export interface ProductRecommendationCase {
    id: string;
    question: string;
    expectedProductId: string;
}

export const productRecommendationCases: ProductRecommendationCase[] = [
    {
        id: "EVAL-001",
        question: "Želim prsten sa dečjom kosom.",
        expectedProductId: "30269",
    },
    {
        id: "EVAL-002",
        question: "Tražim prsten sa dlakom ljubimca, ali ne želim burme.",
        expectedProductId: "30280",
    },
    {
        id: "EVAL-003",
        question: "Želim prsten od amaranta i tikovine.",
        expectedProductId: "30263",
    },
    {
        id: "EVAL-004",
        question: "Želim burme sa dlakom ljubimca.",
        expectedProductId: "30275",
    },
];
