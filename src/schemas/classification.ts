import { z } from "zod";

export const classificationSchema = z.object({
  intent: z.enum(["product_recommendation", "product_question", "other"]),

  collection: z.enum(["Memory", "Steel Line", "Bentwood", "Other"]),

  productType: z
    .enum(["ring", "wedding_bands", "ring_box", "ring_sizer", "other"])
    .nullable(),

  productFeatures: z.array(
    z.enum(["standard", "epoxy", "wire", "geometry", "crystal", "memory"]),
  ),

  purposes: z.array(
    z.enum(["engagement", "wedding", "gift", "memory", "personal"]),
  ),

  confidence: z.number().min(0).max(1),
});

export type Classification = z.infer<typeof classificationSchema>;
