import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import ErrorResponse from "../utils/errorResponse";

// Protect routes
export const protect = async (req: Request, res: Response, next: NextFunction) => {
	let token;

	if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
		// Set token from Bearer token in header
		token = req.headers.authorization.split(" ")[1];
		// Set token from cookie
	} else if (req.cookies.token) {
		token = req.cookies.token;
	}

	// Make sure token exists
	if (!token) {
		return next(new ErrorResponse("Not authorized to access this route", 401));
	}

	try {
		// Verify token
		const decoded = jwt.verify(token, process.env.JWT_SECRET!);
		(req as any).user = await User.findById((decoded as any).id);
		next();
	} catch (err) {
		return next(new ErrorResponse("Not authorized to access this route", 401));
	}
};

// Grant access to specific roles
export const authorize = (...roles: string[]) => {
	return (req: Request, res: Response, next: NextFunction) => {
		if (!roles.includes((req as any).user.role)) {
			return next(new ErrorResponse(`User role ${(req as any).user.role} is not authorized to access this route`, 403));
		}
		next();
	};
};
