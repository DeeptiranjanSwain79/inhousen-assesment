import Tesseract from "tesseract.js";

export const runOCR = async (imageInput: string | Buffer): Promise<string> => {
    try {
        console.log("[OCR] Starting OCR extraction...");

        const result = await Tesseract.recognize(imageInput, "eng", {
            logger: (m) => {
                if (m.status === "recognizing text") {
                    console.log(`[OCR] Progress: ${(m.progress * 100).toFixed(0)}%`);
                }
            },
        });

        const text = result.data.text?.trim();
        if (!text || text.length < 5) {
            throw new Error("Empty or unreadable OCR result");
        }

        console.log("[OCR] Extraction successful.");
        return text;
    } catch (err: any) {
        // Detect common Tesseract image errors
        const errMsg = String(err?.message || err);

        if (errMsg.includes("Error attempting to read image")) {
            console.error("[OCR] Image format not supported or corrupt.");
        } else if (errMsg.includes("no pix returned")) {
            console.error("[OCR] Failed to decode image, possibly invalid or blank.");
        } else {
            console.error("[OCR] Unexpected error:", errMsg);
        }

        // Optional: save a fallback for debugging
        // fs.writeFileSync("failed_ocr_input.log", typeof imageInput === "string" ? imageInput : "<Buffer>");

        throw new Error("OCR extraction failed: " + errMsg);
    }
};
