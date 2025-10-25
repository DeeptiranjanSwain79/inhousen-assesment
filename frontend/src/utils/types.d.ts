/* eslint-disable @typescript-eslint/no-explicit-any */

export interface UserType {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LineItemType {
    _id: string;
    invoiceId: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface InvoiceType {
    _id: string;
    status: "UPLOADED" | "EXTRACTED" | "NEEDS_REVIEW" | "SAVED";
    filePath: string;
    supplierName?: string | null;
    invoiceNumber?: string | null;
    invoiceDate?: string | null;
    currency: string;
    subtotal?: number | null;
    total?: number | null;
    rawLLMJson?: Record<string, any>;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    lineItems?: LineItemType[];
}
