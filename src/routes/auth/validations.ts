// /Users/techuz/Downloads/cashflow_backend/src/routes/auth/validations.ts
import { check, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";
import ErrorResponse from "../../utils/errorResponse";

export const validateRegister = [
	check("name", "Please add name").not().isEmpty(),
	check("email", "Please include a valid email").isEmail(),
	check("password", "Please enter a password with 6 or more characters").isLength({ min: 6 }),
	(req: Request, res: Response, next: NextFunction) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return next(new ErrorResponse(errors.array()[0].msg, 400));
		}
		next();
	},
];

export const validateLogin = [
	check("email", "Please include a valid email").isEmail(),
	check("password", "Password is required").exists(),
	(req: Request, res: Response, next: NextFunction) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return next(new ErrorResponse(errors.array()[0].msg, 400));
		}
		next();
	},
];

export const validateForgotPassword = [
	check("email", "Please include a valid email").isEmail(),
	(req: Request, res: Response, next: NextFunction) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return next(new ErrorResponse(errors.array()[0].msg, 400));
		}
		next();
	},
];

export const validateResetPassword = [
	check("password", "Please enter a password with 6 or more characters").isLength({ min: 6 }),
	(req: Request, res: Response, next: NextFunction) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return next(new ErrorResponse(errors.array()[0].msg, 400));
		}
		next();
	},
];
