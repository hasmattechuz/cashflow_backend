"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Simple onboarding endpoint to match frontend's onboardingURL()
// POST /api/profile/onboard
router.post("/onboard", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // For now, just acknowledge receipt of the onboarding payload.
        // You can extend this to persist profile data as needed.
        return res.status(200).json({
            success: true, message: "Onboarding data received", data: req.body
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false, message: "Failed to process onboarding data"
        });
    }
}));
exports.default = router;
