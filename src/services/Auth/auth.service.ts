import { Request, Response } from "express";
import User, { IUser } from "../../models/user.model";
import ErrorResponse from "../../utils/errorResponse";
import crypto from "crypto";
// import { sendEmail } from "../../utils/sendEmail"; // Email functionality disabled

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req: Request, res: Response, next: any) => {
	try {
		const {
			name, email, password, role 
		} = req.body;

		// Check if email already exists
		const existing = await User.findOne({ email });
		if (existing) {
			return next(new ErrorResponse("Email already registered", 400));
		}

		// Create user
		const user = await User.create({
			name,
			email,
			password,
			role : role || "guest",
		});

		sendTokenResponse(user, 200, res);
	} catch (err: any) {
		next(err);
	}
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response, next: any) => {
	try {
		const { email, password } = req.body;

		// Validate email & password
		if (!email || !password) {
			return next(new ErrorResponse("Please provide an email and password", 400));
		}

		// Check for user
		const user = await User.findOne({ email }).select("+password");

		if (!user) {
			return next(new ErrorResponse("Invalid credentials", 401));
		}

		// Check if password matches
		const isMatch = await user.matchPassword(password);

		if (!isMatch) {
			return next(new ErrorResponse("Invalid credentials", 401));
		}

		// Return token and user details in the shape expected by the new frontend
		const token = user.getSignedJwtToken();
		const loginDetail = {
			id : (user as any)._id,
			name : user.name,
			email : user.email,
			role : (user as any).role,
			phone : (user as any).phone,
		};

		res.status(200).json({
			token, loginDetail 
		});
	} catch (err) {
		next(err);
	}
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req: Request, res: Response, next: any) => {
	try {
		const user = await User.findById((req as any).user.id);
		res.status(200).json({
			success : true,
			data : user,
		});
	} catch (err) {
		next(err);
	}
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req: Request, res: Response, next: any) => {
	try {
		const user = await User.findOne({ email: req.body.email });

		// Get reset token
		const resetToken = user.getResetPasswordToken();

		await user.save({ validateBeforeSave: false });

		// Create reset url
		const resetUrl = `${req.protocol}://${req.get("host")}/api/auth/reset-password/${resetToken}`;

		const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

		try {
			if (user) {
				// Email sending disabled for development
				// await sendEmail({
				// 	email : user.email,
				// 	subject : "Password reset token",
				// 	message,
				// });
				console.log(`[Dev] Password reset email would be sent to ${user.email}: ${message}`);
			}

			// Always return 200 to avoid exposing whether a user exists for the email
			res.status(200).json({
				success : true, data : "Email sent" 
			});
		} catch (err) {
			console.error(err);
			user.resetPasswordToken = undefined;
			user.resetPasswordExpire = undefined;

			await user.save({ validateBeforeSave: false });

			return next(new ErrorResponse("Email could not be sent", 500));
		}
	} catch (err) {
		next(err);
	}
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req: Request, res: Response, next: any) => {
	try {
		// Get hashed token (param name aligned with frontend: :token)
		const resetPasswordToken = crypto.createHash("sha256").update((req.params as any).token).digest("hex");

		const user = await User.findOne({
			resetPasswordToken,
			resetPasswordExpire : { $gt: Date.now() },
		});

		if (!user) {
			return next(new ErrorResponse("Invalid token", 400));
		}

		// Set new password (field name aligned with frontend: newPassword)
		user.password = (req.body as any).newPassword;
		user.resetPasswordToken = undefined;
		user.resetPasswordExpire = undefined;
		await user.save();

		sendTokenResponse(user, 200, res);
	} catch (err) {
		next(err);
	}
};

// @desc    Update user details
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
export const updateDetails = async (req: Request, res: Response, next: any) => {
	try {
		const fieldsToUpdate = {
			name : req.body.name,
			email : req.body.email,
		};

		const user = await User.findByIdAndUpdate((req as any).user.id, fieldsToUpdate, {
			new : true,
			runValidators : true,
		});

		res.status(200).json({
			success : true,
			data : user,
		});
	} catch (err) {
		next(err);
	}
};

// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
export const updatePassword = async (req: Request, res: Response, next: any) => {
	try {
		const user = await User.findById((req as any).user.id).select("+password");

		// Check current password
		if (!(await user.matchPassword(req.body.currentPassword))) {
			return next(new ErrorResponse("Password is incorrect", 401));
		}

		user.password = req.body.newPassword;
		await user.save();

		sendTokenResponse(user, 200, res);
	} catch (err) {
		next(err);
	}
};

// @desc    Logout / clear cookie
// @route   GET /api/v1/auth/logout
// @access  Private
export const logout = async (req: Request, res: Response) => {
	res.cookie("token", "none", {
		expires : new Date(Date.now() + 10 * 1000),
		httpOnly : true,
	});

	res.status(200).json({
		success : true,
		data : {},
	});
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user: IUser, statusCode: number, res: Response) => {
	// Create token
	const token = user.getSignedJwtToken();

	const options = {
		expires : new Date(
			Date.now() + (process.env.JWT_COOKIE_EXPIRE ? parseInt(process.env.JWT_COOKIE_EXPIRE) : 30) * 24 * 60 * 60 * 1000
		),
		httpOnly : true,
		secure : process.env.NODE_ENV === "production",
	};

	res.status(statusCode).cookie("token", token, options).json({
		success : true,
		token,
	});
};
