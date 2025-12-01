// /Users/techuz/Documents/react/cashflow-1/cashflow_backend/src/routes/auth/routes.ts
import { Router } from "express";
import { login, signUp, forgotPassword, resetPassword, verifyOTP, resendOTP } from "../../services/Auth";

const router = Router();

// Public routes (aligned with frontend service URLs)
// These now use the MySQL-based auth service (Objection + Knex)
router.post("/register", signUp);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);

export default router;
