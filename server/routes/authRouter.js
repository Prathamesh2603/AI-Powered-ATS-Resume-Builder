// External Module
import express from "express";
import { getCurrentUser, postLogin, postLogout, postRegister } from "../controller/authController.js";
import protect from "../middleware/authMiddleware.js";

const authRouter = express.Router();

authRouter.post("/register", postRegister);      // Registration
authRouter.post("/login", postLogin);            // Login
authRouter.post("/logout", postLogout);          // Logout
authRouter.get("/me", protect, getCurrentUser);  // Identifying the user with token and getting the currnet user.

export default authRouter;