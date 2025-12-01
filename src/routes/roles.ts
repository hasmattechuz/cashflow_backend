import { Router } from "express";
import { authorize } from "../middleware/auth";
import { isInvestor, isSubscriber } from "./auth/accessControls";

const router = Router();

// Protected routes (require authentication)
router.get("/protected", (req, res) => {
	res.json({
		success : true, user : (req as any).user 
	});
});

// Admin only route
router.get("/admin", authorize("admin"), (req, res) => {
	res.json({
		success : true, message : "Admin access granted" 
	});
});

// Investor only route
router.get("/investor", isInvestor, (req, res) => {
	res.json({
		success : true, message : "Investor access granted" 
	});
});

// Subscriber only route
router.get("/subscriber", isSubscriber, (req, res) => {
	res.json({
		success : true, message : "Subscriber access granted" 
	});
});

export default router;
