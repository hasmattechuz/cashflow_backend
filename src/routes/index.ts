import { Router } from "express";
import authRoutes from "./auth/routes";
import roleRoutes from "./roles"; // Make sure this import is correct
import profileRoutes from "./profile/routes";

const router = Router();

// Mount routers
router.use("/auth", authRoutes);
router.use("/roles", roleRoutes);
router.use("/profile", profileRoutes);

export default router;
