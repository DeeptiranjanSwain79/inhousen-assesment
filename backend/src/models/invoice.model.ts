import mongoose, { Schema, model, Document, Types } from "mongoose";

export interface IInvoice extends Document {
    status: "UPLOADED" | "EXTRACTED" | "NEEDS_REVIEW" | "SAVED";
    filePath: string;
    supplierName?: string | null;
    invoiceNumber?: string | null;
    invoiceDate?: string | null;
    currency: string;
    subtotal?: number | null;
    total?: number | null;
    rawLLMJson?: Record<string, any>;
    createdBy: mongoose.Schema.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const invoiceSchema = new Schema<IInvoice>(
    {
        status: {
            type: String,
            enum: ["UPLOADED", "EXTRACTED", "NEEDS_REVIEW", "SAVED"],
            default: "UPLOADED",
            required: true,
        },
        filePath: { type: String, required: true },
        supplierName: { type: String, default: null },
        invoiceNumber: { type: String, default: null },
        invoiceDate: { type: String, default: null },
        currency: { type: String, required: true, default: "INR" },
        subtotal: { type: Number, default: null },
        total: { type: Number, default: null },
        rawLLMJson: { type: Schema.Types.Mixed, default: {} },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

invoiceSchema.virtual("lineItems", {
    ref: "LineItem",
    localField: "_id",
    foreignField: "invoiceId",
    justOne: false,
});

invoiceSchema.set("toObject", { virtuals: true });
invoiceSchema.set("toJSON", { virtuals: true });

export const Invoice = model<IInvoice>("Invoice", invoiceSchema);
