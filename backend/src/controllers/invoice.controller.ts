import { NextFunction, Response } from "express";
import { encryptResponse } from "../utils/encryptResponse";
import ErrorHandler from "../utils/ErrorHandler";
import { catchAsyncError } from "../middleware/cathcAsyncError";
import { uploadToFirebase } from "../services/firebase.service";
import { PDFParse } from 'pdf-parse';
import { extractInvoiceData } from "../utils/ai";
import { Invoice } from "../models/invoice.model";
import { runOCR } from "../utils/ocr";
import { LineItem } from "../models/line-item.model";

export const uploadInvoice = catchAsyncError(
    async (req: any, res: Response, next: NextFunction) => {
        try {
            // STEP 0: Validate file presence and size
            const file = req.files?.invoice?.[0];
            if (!file) {
                return next(new ErrorHandler("No file uploaded.", 400));
            }

            const MAX_FILE_SIZE_MB = 10;
            const fileSizeMB = file.size / (1024 * 1024);

            if (fileSizeMB > MAX_FILE_SIZE_MB) {
                return next(
                    new ErrorHandler(`File too large. Must be ≤ ${MAX_FILE_SIZE_MB} MB.`, 413)
                );
            }

            // STEP 1: Upload file to Firebase (or S3)
            let invoiceUrl: string | null = null;
            const uploaded = await uploadToFirebase("invoice", req.files?.invoice);
            if (uploaded && uploaded.length > 0) {
                invoiceUrl = uploaded[0]?.url as string;
            }

            if (!invoiceUrl) {
                return next(
                    new ErrorHandler("Something went wrong while uploading the file.", 400)
                );
            }

            // STEP 2: Extract raw text (PDF or OCR)
            let pdfText = "";

            if (file.mimetype === "application/pdf") {
                const parser = new PDFParse({ url: invoiceUrl });

                const result = await parser.getText();
                pdfText = result.text.trim();
            } else if (
                file.mimetype === "image/png" ||
                file.mimetype === "image/jpeg" ||
                file.mimetype === "image/jpg"
            ) {
                try {
                    pdfText = await runOCR(file.buffer);
                } catch (err: any) {
                    throw new Error("Failed to extract text from image. " + err?.message);
                }
            } else {
                return next(
                    new ErrorHandler("Unsupported file type. Upload PDF or image only.", 415)
                );
            }

            if (!pdfText || pdfText.length < 20) {
                return next(
                    new ErrorHandler("Failed to extract readable text from file.", 422)
                );
            }

            // STEP 3: Send extracted text to AI (Gemini)
            const extractedData = await extractInvoiceData(pdfText);

            // STEP 4: Store in DB (raw + AI output)
            const invoiceDoc = await Invoice.create({
                status: extractedData ? "EXTRACTED" : "UPLOADED",
                filePath: invoiceUrl,
                rawLLMJson: extractedData || {},
                createdBy: req.user._id,
            });

            // STEP 5: Respond
            const result = {
                id: invoiceDoc._id,
                filePath: invoiceUrl,
                rawText: pdfText.slice(0, 1000), // limit preview
                extractedData,
            };

            return res.status(200).json({
                success: true,
                result: encryptResponse(result),
                invoiceId: invoiceDoc._id,
            });
        } catch (error: any) {
            console.error("Upload Invoice Error:", error);
            return next(new ErrorHandler(error.message, 500));
        }
    }
);

export const saveInvoiceData = catchAsyncError(
    async (req: any, res: Response, next: NextFunction) => {
        try {
            const { invoiceId } = req.params;
            const { supplierName, invoiceNumber, invoiceDate, currency, subtotal, total, lineItems } =
                req.body;
            const userId = req.user?._id;

            if (!invoiceId) return next(new ErrorHandler("Invoice ID is required.", 400));

            const invoice = await Invoice.findById(invoiceId);
            if (!invoice) return next(new ErrorHandler("Invoice not found.", 404));

            if (invoice.createdBy.toString() !== userId.toString()) {
                return next(new ErrorHandler("Unauthorized access.", 401));
            }

            // Update invoice fields
            invoice.status = "SAVED";
            invoice.supplierName = supplierName || invoice.supplierName;
            invoice.invoiceNumber = invoiceNumber || invoice.invoiceNumber;
            invoice.invoiceDate = invoiceDate || invoice.invoiceDate;
            invoice.currency = currency || invoice.currency;
            invoice.subtotal = subtotal ?? invoice.subtotal;
            invoice.total = total ?? invoice.total;
            invoice.rawLLMJson = { ...invoice.rawLLMJson, lineItems };

            await invoice.save();

            // Remove old line items
            await LineItem.deleteMany({ invoiceId: invoice._id });

            // Save new line items
            if (Array.isArray(lineItems)) {
                const itemsToInsert = lineItems.map((item: any) => ({
                    invoiceId: invoice._id,
                    description: item.description,
                    quantity: item.quantity,
                    unitPrice: item.unit_price,
                    lineTotal: item.line_total,
                    createdBy: userId,
                }));
                await LineItem.insertMany(itemsToInsert);
            }

            return res.status(200).json({
                success: true,
                result: encryptResponse(invoice),
                message: "Invoice saved successfully.",
            });
        } catch (error: any) {
            console.error("Upload Invoice Error:", error);
            return next(new ErrorHandler(error.message, 500));
        }
    }
);

export const updateInvoiceData = catchAsyncError(
    async (req: any, res: Response, next: NextFunction) => {
        try {
            const { invoiceId } = req.params;
            const { updates, lineItems } = req.body;
            const userId = req.user?._id;

            if (!invoiceId) return next(new ErrorHandler("Invoice ID is required.", 400));

            const invoice = await Invoice.findById(invoiceId);
            if (!invoice) return next(new ErrorHandler("Invoice not found.", 404));

            if (invoice.createdBy.toString() !== userId.toString()) {
                return next(new ErrorHandler("Unauthorized access.", 401));
            }

            // Update only provided fields
            Object.keys(updates || {}).forEach((key) => {
                (invoice as any)[key] = (updates as any)[key];
            });

            // Update rawLLMJson if lineItems provided
            if (lineItems) {
                invoice.rawLLMJson = { ...invoice.rawLLMJson, lineItems };

                // Remove old line items and insert new ones
                await LineItem.deleteMany({ invoiceId: invoice._id });
                const itemsToInsert = lineItems.map((item: any) => ({
                    invoiceId: invoice._id,
                    description: item.description,
                    quantity: item.quantity,
                    unitPrice: item.unit_price,
                    lineTotal: item.line_total,
                    createdBy: userId,
                }));
                await LineItem.insertMany(itemsToInsert);
            }

            await invoice.save();

            return res.status(200).json({
                success: true,
                result: encryptResponse(invoice),
                message: "Invoice updated successfully.",
            });
        } catch (error: any) {
            console.error("Upload Invoice Error:", error);
            return next(new ErrorHandler(error.message, 500));
        }
    }
);

export const getMyInvoices = catchAsyncError(
    async (req: any, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?._id;

            const invoices = await Invoice.find({ createdBy: userId }).populate("lineItems").sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                result: encryptResponse(invoices),
                message: "Invoices fetched successfully.",
            });
        } catch (error: any) {
            console.error("Fetch Invoices Error:", error);
            return next(new ErrorHandler(error.message, 500));
        }
    }
);

export const getInvoiceDetails = catchAsyncError(
    async (req: any, res: Response, next: NextFunction) => {
        try {
            const { invoiceId } = req.params;
            const userId = req.user?._id;

            if (!invoiceId) {
                return next(new ErrorHandler("Invoice ID is required.", 400));
            }

            const invoice = await Invoice.findOne({ _id: invoiceId, createdBy: userId }).populate("lineItems");

            if (!invoice) {
                return next(new ErrorHandler("Invoice not found.", 404));
            }

            return res.status(200).json({
                success: true,
                result: encryptResponse(invoice),
                message: "Invoice details fetched successfully.",
            });
        } catch (error: any) {
            console.error("Get Invoice Details Error:", error);
            return next(new ErrorHandler(error.message, 500));
        }
    }
);
