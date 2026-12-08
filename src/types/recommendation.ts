export interface ProductRecommendation {
  collection: "Memory" | "Steel Line" | "Bentwood" | "Unknown";
  customer_intent: string;
  material: string | null;
  needs_clarification: boolean;
  message: string;
}
