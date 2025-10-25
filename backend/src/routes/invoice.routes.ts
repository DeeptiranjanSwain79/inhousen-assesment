import { Router } from "express";
import upload from "../utils/multer";
import { getInvoiceDetails, getMyInvoices, saveInvoiceData, updateInvoiceData, uploadInvoice } from "../controllers/invoice.controller";
import { uploadRateLimiter } from "../utils/rateLimiter";
import { isAuthenticated } from "../middleware/auth";

const invoiceRouter = Router();

invoiceRouter.route("/upload").post(
    uploadRateLimiter,
    isAuthenticated,
    upload.fields([
        { name: "invoice", maxCount: 1 }
    ]),
    uploadInvoice
)

invoiceRouter.route("/me")
    .get(uploadRateLimiter, isAuthenticated, getMyInvoices)

invoiceRouter.route("/:invoiceId")
    .post(uploadRateLimiter, isAuthenticated, saveInvoiceData)
    .patch(uploadRateLimiter, isAuthenticated, updateInvoiceData)
    .get(uploadRateLimiter, isAuthenticated, getInvoiceDetails);

export default invoiceRouter;