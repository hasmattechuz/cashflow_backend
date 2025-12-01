"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const accessControls_1 = require("./auth/accessControls");
const router = (0, express_1.Router)();
// Protected routes (require authentication)
router.get("/protected", (req, res) => {
    res.json({
        success: true, user: req.user
    });
});
// Admin only route
router.get("/admin", (0, auth_1.authorize)("admin"), (req, res) => {
    res.json({
        success: true, message: "Admin access granted"
    });
});
// Investor only route
router.get("/investor", accessControls_1.isInvestor, (req, res) => {
    res.json({
        success: true, message: "Investor access granted"
    });
});
// Subscriber only route
router.get("/subscriber", accessControls_1.isSubscriber, (req, res) => {
    res.json({
        success: true, message: "Subscriber access granted"
    });
});
exports.default = router;
