import mongoose, { Schema, model, Document, Types } from "mongoose";

export interface ILineItem extends Document {
  invoiceId: Types.ObjectId;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  createdBy: mongoose.Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const lineItemSchema = new Schema<ILineItem>(
  {
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice", required: true },
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export const LineItem = model<ILineItem>("LineItem", lineItemSchema);
