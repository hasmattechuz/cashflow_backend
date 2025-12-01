"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// /Users/techuz/Documents/react/cashflow-1/cashflow_backend/src/routes/auth/routes.ts
const express_1 = require("express");
const Auth_1 = require("../../services/Auth");
const router = (0, express_1.Router)();
// Public routes (aligned with frontend service URLs)
// These now use the MySQL-based auth service (Objection + Knex)
router.post("/register", Auth_1.signUp);
router.post("/login", Auth_1.login);
router.post("/forgot-password", Auth_1.forgotPassword);
router.post("/reset-password/:token", Auth_1.resetPassword);
router.post("/verify-otp", Auth_1.verifyOTP);
router.post("/resend-otp", Auth_1.resendOTP);
exports.default = router;
