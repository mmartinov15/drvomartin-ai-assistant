
import { processWooCustomerQuestion } from "./wooPipeline.js";

export interface CustomerAssistantResult {
    reply: string;
    success: boolean;
}

export async function answerCustomer(
    question: string,
    processQuestion = processWooCustomerQuestion,
): Promise<CustomerAssistantResult> {
    try {
        const result = await processQuestion(question);

        return {
            reply: result.reply,
            success: true,
        };
    } catch (error) {
        console.error("Customer assistant error:", error);

        return {
            reply:
                "Trenutno ne mogu da proverim proizvode u katalogu. " +
                "Molimo pokušajte ponovo malo kasnije ili nas kontaktirajte direktno.",
            success: false,
        };
    }
}
