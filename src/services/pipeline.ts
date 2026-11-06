
import { classifyQuestion } from "./classifier.js";
import { generateResponse } from "./responseGenerator.js";
import type { Classification } from "../schemas/classification.js";

export interface PipelineResult {
  question: string;
  classification: Classification;
  reply: string;
}

export async function processCustomerQuestion(
  question: string
): Promise<PipelineResult> {
  const normalizedQuestion = question.trim();

  if (!normalizedQuestion) {
    throw new Error("Customer question cannot be empty");
  }

  // Step 1: Classify customer intent and collection.
  const classification = await classifyQuestion(
    normalizedQuestion
  );

  // Step 2: Generate a response using product knowledge.
  const reply = await generateResponse(
    normalizedQuestion,
    classification
  );

  // Step 3: Return a structured result.
  return {
    question: normalizedQuestion,
    classification,
    reply
  };
}
