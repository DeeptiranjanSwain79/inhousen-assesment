/* eslint-disable @typescript-eslint/no-explicit-any */
import { decryptResponse } from "../utils/decryptResponse";
import { PrivateAPI } from "./axiosClient";

export const uploadInvoice = async (data: any) => {
    try {
        const { data: resData, status } = await PrivateAPI.post('/invoices/upload', data);
        if (status === 200) {
            const temp = await decryptResponse(resData.result);
            resData.result = temp;
            return resData;
        } else {
            throw new Error("Something went wrong. Please try again later");
        }
    } catch (error: any) {
        console.error("Error during invoice operations:", error);
        throw new Error(error.response?.data?.message || "Something went wrong.");
    }
}

export const saveInvoice = async (invoiceId: string, data: any) => {
    try {
        const { data: resData, status } = await PrivateAPI.post(`/invoices/${invoiceId}`, data);
        if (status === 200) {
            const temp = await decryptResponse(resData.result);
            resData.result = temp;
            return resData;
        } else {
            throw new Error("Something went wrong. Please try again later");
        }
    } catch (error: any) {
        console.error("Error during invoice operations:", error);
        throw new Error(error.response?.data?.message || "Something went wrong. Please try again later");
    }
}

export const patchInvoice = async (invoiceId: string, data: any) => {
    try {
        const { data: resData, status } = await PrivateAPI.patch(`/invoices/${invoiceId}`, data);
        if (status === 200) {
            const temp = await decryptResponse(resData.result);
            resData.result = temp;
            return resData;
        } else {
            throw new Error("Something went wrong. Please try again later");
        }
    } catch (error: any) {
        console.error("Error during invoice operations:", error);
        throw new Error(error.response?.data?.message || "Something went wrong. Please try again later");
    }
}

export const getInvoiceDetails = async (invoiceId: string) => {
    try {
        const { data: resData, status } = await PrivateAPI.get(`/invoices/${invoiceId}`);
        if (status === 200) {
            const temp = await decryptResponse(resData.result);
            resData.result = temp;
            return resData;
        } else {
            throw new Error("Something went wrong. Please try again later");
        }
    } catch (error: any) {
        console.error("Error during invoice operations:", error);
        throw new Error(error.response?.data?.message || "Something went wrong. Please try again later");
    }
}

export const getMyInvoices = async () => {
    try {
        const { data: resData, status } = await PrivateAPI.get(`/invoices/me`);
        if (status === 200) {
            const temp = await decryptResponse(resData.result);
            resData.result = temp;
            return resData;
        } else {
            throw new Error("Something went wrong. Please try again later");
        }
    } catch (error: any) {
        console.error("Error during invoice operations:", error);
        throw new Error(error.response?.data?.message || "Something went wrong.");
    }
}