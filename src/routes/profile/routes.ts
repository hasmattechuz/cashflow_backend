import { Router, Request, Response } from "express";

const router = Router();

// Simple onboarding endpoint to match frontend's onboardingURL()
// POST /api/profile/onboard
router.post("/onboard", async (req: Request, res: Response) => {
	try {
		// For now, just acknowledge receipt of the onboarding payload.
		// You can extend this to persist profile data as needed.
		return res.status(200).json({
			success : true, message : "Onboarding data received", data : req.body 
		});
	} catch (error) {
		return res.status(500).json({
			success : false, message : "Failed to process onboarding data" 
		});
	}
});

export default router;
