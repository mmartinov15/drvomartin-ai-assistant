export type ResponseType =
  | "clarification"
  | "product_recommendation"
  | "category_recommendation"
  | "custom_order"
  | "contact_required"
  | "informational";

export interface ResponseDecision {
  type: ResponseType;
  reason: string;
  reqiresContact?: boolean;
}
