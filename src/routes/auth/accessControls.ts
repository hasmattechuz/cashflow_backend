// /Users/techuz/Downloads/cashflow_backend/src/routes/auth/accessControls.ts
import { Request, Response, NextFunction } from "express";
import ErrorResponse from "../../utils/errorResponse";

// Role-based access control middleware
export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
	if ((req as any).user.role !== "admin") {
		return next(new ErrorResponse("Not authorized to access this route", 403));
	}
	next();
};

export const isInvestor = (req: Request, res: Response, next: NextFunction) => {
	if ((req as any).user.role !== "investor") {
		return next(new ErrorResponse("Not authorized to access this route", 403));
	}
	next();
};

export const isSubscriber = (req: Request, res: Response, next: NextFunction) => {
	if ((req as any).user.role !== "subscriber") {
		return next(new ErrorResponse("Not authorized to access this route", 403));
	}
	next();
};
