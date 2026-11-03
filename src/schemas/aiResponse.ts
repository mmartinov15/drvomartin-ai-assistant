import{z} from "zod";

export const aiResponseSchema = z.object({
    intent: z.enum([
        "product_recommendation",
        "product_question",
        "other",
    ]),

    collection: z.enum([
        "Memory",
        "Steel Line",
        "Bentwood",
        "Other",
    ]), 

    confidence: z.number().min(0).max(1),

    reply: z.string().min(1),

});

export type AIResponse = z.infer<
  typeof aiResponseSchema
>;