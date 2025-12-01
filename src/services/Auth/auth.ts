import { Request, Response } from "express";
import { User } from "../../models";
import passwordHelper from "../../tokens/password";
import { signJwt, validateJwt } from "../../providers/jwt";
import generateRandom from "../../config/generateRandom";
import { roles, userStatus } from "../../config/constant";
import userMail from "../user/userMail";

// Extend the Request interface for clarity and type safety
interface AuthRequestBody extends Request {
  body: {
    email: string;
    password: string;
    role: string;
    name?: string;
    phone?: string;
    newPassword?: string;
    code?: string;
  };
  // 'pre' is typically populated by a preceding middleware
  pre: {
    user: any; // User object fetched by middleware (e.g., in a lookup by email)
  };
}

// --- SIGNUP ---
/**
 * Handles new user registration.
 * Creates an inactive user and sends a verification email.
 */
export const signUp = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();

	try {
		const {
			email, password, role = roles.guest, name, phone 
		} = req.body;

		// Enhanced validation
		if (!email || !password) {
			await trx.rollback();
			return res.withError("EMAIL_AND_PASSWORD_REQUIRED", 400);
		}

		// Email format validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			await trx.rollback();
			return res.withError("INVALID_EMAIL_FORMAT", 400);
		}

		// Password strength validation
		if (password.length < 8) {
			await trx.rollback();
			return res.withError("PASSWORD_TOO_SHORT", 400);
		}

		// Check if user already exists (including inactive users)
		const existingUser = await User.query(trx).findOne({ email });
		if (existingUser) {
			await trx.rollback();
			
			// If user exists but is inactive, resend OTP instead of error
			if (existingUser.userStatus === userStatus.inactive) {
				const newOTP = generateRandom.generateRandomNum(4).toString();
				
				// Update existing inactive user with new OTP
				await User.query(trx)
					.where({ id: existingUser.id! })
					.update({ verificationCode: newOTP });
				
				await trx.commit();
				
				console.log(`[Dev] Resent OTP for existing inactive user ${email}: ${newOTP}`);
				
				return res.withData(
					{
						email : existingUser.email,
						role : existingUser.role,
						requiresVerification : true,
						message : "Account exists but not verified. New OTP sent."
					},
					"USER_EXISTS_OTP_RESENT",
					200
				);
			}
			
			return res.withError("EMAIL_ALREADY_EXISTS", 409);
		}

		// Generate required values
		const verificationCode = generateRandom.generateRandomNum(4).toString();
		const encryptedPassword = await passwordHelper.encryptPassword(password);

		console.log(`[Dev] Generated OTP for new user ${email}: ${verificationCode}`);

		// Create new user
		const newUser = await (User.query(trx) as any).insert({
			email,
			password : encryptedPassword,
			role,
			name,
			phone,
			verificationCode,
			userStatus : userStatus.inactive,
		});

		await trx.commit();

		return res.withData(
			{
				email : newUser.email,
				role : newUser.role,
				requiresVerification : true,
				otp : verificationCode, // Include OTP for development (remove in production)
				message : "Account created successfully. Please verify your email."
			},
			"AUTH_SIGNUP_SUCCESS",
			201
		);
	} catch (error) {
		await trx.rollback();
		console.error("Signup failed:", error);
		return res.withError("SIGNUP_FAILED", 500, error);
	}
};

// --- LOGIN ---
/**
 * Handles user login and session creation.
 * Forces inactive users to verify first.
 */
export const login = async (req: Request, res: Response) => {
	try {
		const { password, email } = req.body;

		if (!email || !password) {
			return res.withError("EMAIL_AND_PASSWORD_REQUIRED", 400);
		}

		// Email format validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			return res.withError("INVALID_EMAIL_FORMAT", 400);
		}

		// Fetch user from database
		const user = await User.query().findOne({ email });

		if (!user) {
			// Return generic error to prevent enumeration of existing emails
			return res.withError("INVALID_CREDENTIALS", 401);
		}

		// 1. Handle Inactive User
		if (user.userStatus === userStatus.inactive) {
			const code = generateRandom.generateRandomNum(4).toString();
			console.log(`[Dev] Generated new OTP for inactive user ${email}: ${code}`);
			
			// Update the database with a new code
			await User.query().patch({ verificationCode: code }).where("id", user.id!);

			// Send new verification code (uncomment when email service is ready)
			// await userMail.sendVerificationEmail({ email: user.email, code });
			console.log(`[Dev] New OTP for ${user.email}: ${code}`);

			return res.withError("USER_INACTIVE_VERIFY_CODE_SENT", 401, { 
				message : "USER_INACTIVE_VERIFY_CODE_SENT",
				email : user.email,
				otp : code, // Include OTP for development (remove in production)
				requiresVerification : true
			});
		}

		// 2. Check Password
		const passwordHash = user.password;
		if (!(await passwordHelper.decryptPassword(passwordHash!, password))) {
			return res.withError("INVALID_CREDENTIALS", 401);
		}

		// 3. Generate Auth Token
		const token = signJwt({
			userId : user.id,
			email : user.email,
			role : user.role,
			status : user.userStatus,
			purpose : "auth",
		});

		// 4. Fetch User Details with Graph
		const userData = await User.query()
			.select("id", "email", "role", "userStatus", "name", "phone")
			.findOne({ id: user.id }) // Use the fetched user's ID
			.withGraphFetched("guest(guestDetails)")
			.modifiers({
				guestDetails(builder) {
					builder.select("roomNumber");
				},
			});

		return res.withData(
			{
				token,
				loginDetail : { ...userData },
				message : "Login successful"
			},
			"AUTH_LOGIN_SUCCESS",
			200
		);
	} catch (error) {
		console.error("Login Failed:", error);
		return res.withError("LOGIN_FAILED", 500, error);
	}
};

// --- FORGOT PASSWORD ---
/**
 * Initiates the password reset flow by sending a reset link.
 */
export const forgotPassword = async (req: Request, res: Response) => {
	try {
		const { email } = req.body;
		const user = await User.query().findOne({ email });

		if (!user) {
			// IMPORTANT: Return success even if user not found to prevent email enumeration
			return res.withData(null, "PASSWORD_RESET_LINK_SENT", 200);
		}

		const token = signJwt({
			userId : user.id,
			email : user.email,
			purpose : "password_reset",
		});

		// Adjust the URL to match your frontend route
		const resetLink = `http://localhost:5173/reset-password/${token}`;

		// Assuming userMail.sendPasswordResetEmail exists and handles missing email gracefully
		// await userMail.sendPasswordResetEmail({ email: user.email || "", link: resetLink });
		console.log(`[Dev] Password Reset Link for ${user.email}: ${resetLink}`);

		return res.withData(null, "PASSWORD_RESET_LINK_SENT", 200);
	} catch (error) {
		return res.withError("ForgotPassword Failed: ", 500, error);
	}
};

// --- RESET PASSWORD ---
/**
 * Completes the password reset using a valid JWT token.
 */
export const resetPassword = async (req: Request, res: Response) => {
	// Start transaction outside try block so it can be rolled back in catch
	const trx = await User.startTransaction();
	try {
		const { token } = req.params as { token: string };
		const { newPassword } = req.body;

		// Note: I'm making an assumption that your validateJwt throws on failure/expiry,
		// as is common practice with JWT libraries.
		const verified: any = validateJwt(token);
		const decoded = verified && (verified as any).data ? (verified as any).data : null;

		if (!decoded || decoded.purpose !== "password_reset" || !decoded.userId) {
			await trx.rollback(); // Use await for rollback
			return res.withError("INVALID_OR_EXPIRED_TOKEN", 400);
		}

		const user = await User.query(trx).findById(decoded.userId);

		if (!user) {
			await trx.rollback(); // Use await for rollback
			return res.withError("USER_NOT_FOUND_FOR_TOKEN", 404);
		}

		// >> UPDATED: Added 'await'
		const encryptedNewPassword = await passwordHelper.encryptPassword(newPassword);

		// NOTE: Objection.js patches require the ID be passed to the patch, or the where clause to find it.
		// Also, `user.id ?? null` is safer than `user.id` if the ID is nullable, but since it's the primary key, it should be non-nullable.
		await User.query(trx).patch({ password: encryptedNewPassword }).where("id", user.id as number);

		await trx.commit();
		return res.withData(null, "PASSWORD_RESET_SUCCESS", 200);
	} catch (error: any) {
		await trx.rollback(); // Use await for rollback
		// Handle specific JWT errors
		const errorMessage = error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "PASSWORD_RESET_FAILED";
		return res.withError(errorMessage, 400, error);
	}
};

// --- ACTIVATE USER (Verification) ---
/**
 * Activates a user account using the provided verification code.
 */
export const activateUser = async (req: Request, res: Response) => {
	try {
		const { email, code } = req.body;

		// 1. Update the user status
		const numUpdated = await User.query()
			.where({
				email,
				verificationCode : code,
			})
			.update({
				verificationCode : "",
				userStatus : userStatus.active,
			});

		if (numUpdated === 0) {
			return res.withError("INVALID_EMAIL_OR_CODE", 400);
		}

		// 2. Fetch the newly activated user data
		const user = await User.query()
			.select("id", "email", "role", "userStatus", "name", "phone")
			.findOne({ email: email });

		if (user) {
			// 3. Generate a new authentication token
			const token = signJwt({
				userId : user.id,
				email : user.email,
				role : user.role,
				// userStatus should now be 'active'
				status : user.userStatus,
				purpose : "auth",
			});

			return res.withData(
				{
					token,
					loginDetail : { ...user },
				},
				"USER_ACTIVATED",
				200
			);
		}

		return res.withError("USER_ACTIVATED_BUT_LOGIN_FAILED", 500);
	} catch (error) {
		return res.withError("ActivateUser Failed:", 500, error);
	}
};

// --- VERIFY OTP ---
/**
 * Verifies OTP for email verification and activates user account.
 * Similar to activateUser but specifically for OTP verification flow.
 */
export const verifyOTP = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	
	try {
		const { email, otp } = req.body;

		// Enhanced validation
		if (!email || !otp) {
			await trx.rollback();
			return res.withError("EMAIL_AND_OTP_REQUIRED", 400);
		}

		// Email format validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			await trx.rollback();
			return res.withError("INVALID_EMAIL_FORMAT", 400);
		}

		// OTP format validation (should be 4 digits)
		if (!/^\d{4}$/.test(otp)) {
			await trx.rollback();
			return res.withError("INVALID_OTP_FORMAT", 400);
		}

		// 1. Find user with matching email and OTP
		const user = await User.query(trx)
			.where({
				email,
				verificationCode : otp,
			})
			.first();

		if (!user) {
			// Check if user exists but with different OTP
			const userExists = await User.query(trx).findOne({ email });
			if (userExists && userExists.userStatus === userStatus.active) {
				await trx.rollback();
				return res.withError("USER_ALREADY_VERIFIED", 400);
			} else if (userExists) {
				await trx.rollback();
				return res.withError("INVALID_OTP", 400);
			} else {
				await trx.rollback();
				return res.withError("EMAIL_NOT_FOUND", 400);
			}
		}

		// Check if user is already active
		if (user.userStatus === userStatus.active) {
			await trx.rollback();
			return res.withError("USER_ALREADY_VERIFIED", 400);
		}

		// 2. Update user status and clear verification code (within transaction)
		await User.query(trx)
			.where({ id: user.id! })
			.update({
				verificationCode : "",
				userStatus : userStatus.active,
			});

		// 3. Fetch updated user data (within transaction)
		const userData = await User.query(trx)
			.select("id", "email", "role", "userStatus", "name", "phone")
			.findById(user.id!)
			.withGraphFetched("guest(guestDetails)")
			.modifiers({
				guestDetails(builder) {
					builder.select("roomNumber");
				},
			});

		// 4. Generate authentication token
		const token = signJwt({
			userId : user.id,
			email : user.email,
			role : user.role,
			status : userStatus.active,
			purpose : "auth",
		});

		// Commit transaction before sending response
		await trx.commit();

		console.log(`[Debug] User ${email} verified successfully and activated`);

		return res.withData(
			{
				token,
				loginDetail : { ...userData },
				message : "Account verified successfully"
			},
			"OTP_VERIFICATION_SUCCESS",
			200
		);
	} catch (error) {
		await trx.rollback();
		console.error("OTP Verification Failed:", error);
		return res.withError("OTP_VERIFICATION_FAILED", 500, error);
	}
};

// --- RESEND OTP ---
/**
 * Resends OTP verification code to inactive user's email.
 */
export const resendOTP = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	
	try {
		const { email } = req.body;

		// Enhanced validation
		if (!email) {
			await trx.rollback();
			return res.withError("EMAIL_REQUIRED", 400);
		}

		// Email format validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			await trx.rollback();
			return res.withError("INVALID_EMAIL_FORMAT", 400);
		}

		// 1. Find user by email
		const user = await User.query(trx).findOne({ email });

		if (!user) {
			// Return success to prevent email enumeration
			console.log(`[Debug] Resend OTP requested for non-existent email: ${email}`);
			await trx.commit();
			return res.withData(
				{ message: "If the email exists, a new OTP has been sent" },
				"OTP_RESEND_SUCCESS",
				200
			);
		}

		// 2. Check if user is inactive (only inactive users need OTP)
		if (user.userStatus !== userStatus.inactive) {
			await trx.rollback();
			return res.withError("USER_ALREADY_ACTIVE", 400);
		}

		// 3. Generate new OTP
		const newOTP = generateRandom.generateRandomNum(4).toString();

		// 4. Update user with new OTP (within transaction)
		await User.query(trx)
			.where({ id: user.id! })
			.update({verificationCode: newOTP,});

		// 5. Send OTP via email (commented out for now - uncomment when email service is ready)
		// await userMail.sendVerificationEmail({ email: user.email, code: newOTP });
		console.log(`[Dev] New OTP for ${user.email}: ${newOTP}`);

		console.log(`[Debug] OTP resent successfully for user: ${email}`);

		// Commit transaction
		await trx.commit();

		return res.withData(
			{ 
				message : "New OTP sent successfully",
				email : user.email,
				otp : newOTP // Include OTP for development (remove in production)
			},
			"OTP_RESEND_SUCCESS",
			200
		);
	} catch (error) {
		await trx.rollback();
		console.error("Resend OTP Failed:", error);
		return res.withError("OTP_RESEND_FAILED", 500, error);
	}
};

// --- VALIDATE CODE ---
/**
 * Validates a verification code, typically before allowing a password change or other sensitive action.
 */
export const validateCode = async (req: Request, res: Response) => {
	try {
		const { code } = req.body;
		// Assuming req.pre.user is populated by middleware checking for a valid email/auth state
		const { user } = req.pre;

		if (!user) {
			return res.withError("USER_CONTEXT_MISSING", 401);
		}

		if (code === user.verificationCode) {
			return res.withData(null, "CODE_VALIDATE_SUCCESS", 200);
		} else {
			return res.withError("CODE_INVALID", 406);
		}
	} catch (error) {
		return res.status(500).json({ error: "Internal Server Error" });
	}
};
