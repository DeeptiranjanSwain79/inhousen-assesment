import { Router } from "express";
import { getMyDetails, loginUser, registerUser } from "../controllers/auth.controller";
import { isAuthenticated } from "../middleware/auth";

const authRouter = Router();

authRouter.route("/register").post(registerUser);

authRouter.route("/login").post(loginUser);

authRouter.route("/me").post(isAuthenticated, getMyDetails);

export default authRouter;