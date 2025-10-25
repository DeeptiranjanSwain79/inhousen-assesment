import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const geminiModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

/**
 * Type for the structured invoice data extracted by the LLM.
 */
export interface ExtractedInvoiceData {
    supplier_name: string | null;
    invoice_number: string | null;
    invoice_date: string | null;
    currency: string | null;
    subtotal: number | null;
    total: number | null;
    line_items?: {
        description: string;
        quantity: number;
        unit_price: number;
        line_total: number;
    }[];
}

/**
 * Extract structured invoice data from OCR or parsed PDF text.
 * Automatically ignores irrelevant prompts (like jokes or chit-chat).
 */
export const extractInvoiceData = async (pdfText: string): Promise<ExtractedInvoiceData | null> => {
    try {
        // Basic sanity check
        if (!pdfText || pdfText.trim().length < 30) {
            throw new Error("Invalid or too-short PDF text content.");
        }

        // Build system-like instruction to ensure model behavior
        const prompt = `
            You are an invoice data extraction engine, not a general-purpose chatbot.
            You will receive text content extracted from an invoice file (via OCR or parsing).
            Your task: extract structured invoice data ONLY.

            If the text is unrelated to an invoice (like a joke, story, or unrelated text), 
            respond with "INVALID_INVOICE_DATA".

            Return a JSON object strictly matching this format:
            {
            "supplier_name": string | null,
            "invoice_number": string | null,
            "invoice_date": date | null,
            "currency": string | null,
            "subtotal": number | null,
            "total": number | null,
            "line_items": [
                {
                "description": string,
                "quantity": number,
                "unit_price": number,
                "line_total": number
                }
            ]
            }

            Extract carefully and avoid hallucinating values.
            Here is the extracted invoice text:
            ---
            ${pdfText}
            ---
        `;

        const result = await geminiModel.generateContent(prompt);
        const response = result.response.text().trim();

        if (response.includes("INVALID_INVOICE_DATA")) {
            console.warn("Received non-invoice data.");
            throw new Error("Invalid invoice data.");
        }

        try {
            // Try parsing JSON (handle wrapped Markdown fences)
            const cleaned = response
                .replace(/```json/gi, "")
                .replace(/```/g, "")
                .trim();

            const parsed: ExtractedInvoiceData = JSON.parse(cleaned);
            return parsed;
        } catch (jsonErr) {
            console.error("Failed to parse LLM JSON:", response);
            throw new Error("Failed to parse LLM JSON.");
        }
    } catch (error: any) {
        console.error("Gemini extraction error:", error.message);
        if (error?.message?.toLowerCase().includes("api key not valid")) {
            throw new Error("Gemini extraction error:: Invalid API key.");
        }
        throw new Error("Gemini extraction error::" + error?.message);
    }
};
