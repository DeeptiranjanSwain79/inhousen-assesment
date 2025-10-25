require("dotenv").config();
import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectToDB from "./utils/db";
import { ErrorMiddleWare } from "./middleware/error";
import invoiceRouter from "./routes/invoice.routes";
import rateLimit from "express-rate-limit";
import authRouter from "./routes/auth.routes";
const app = express();

connectToDB();
const API_VERSION = process.env.API_VERSION || "v1";

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "*", credentials: true }));
app.get("/", (_req: Request, res: Response) => {
    res.status(200).send("API is working fine")
});

app.use(`/api/${API_VERSION}/auth`, authRouter);
app.use(`/api/${API_VERSION}/invoices`, invoiceRouter);

app.use(ErrorMiddleWare);

const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per IP per 15 minutes
    message: "Too many requests from this IP. Please try again later.",
});

app.use(globalLimiter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on  http://localhost:${PORT}`);
});
