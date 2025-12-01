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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCode = exports.resendOTP = exports.verifyOTP = exports.activateUser = exports.resetPassword = exports.forgotPassword = exports.login = exports.signUp = void 0;
const models_1 = require("../../models");
const password_1 = __importDefault(require("../../tokens/password"));
const jwt_1 = require("../../providers/jwt");
const generateRandom_1 = __importDefault(require("../../config/generateRandom"));
const constant_1 = require("../../config/constant");
// --- SIGNUP ---
/**
 * Handles new user registration.
 * Creates an inactive user and sends a verification email.
 */
const signUp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { email, password, role = constant_1.roles.guest, name, phone } = req.body;
        // Enhanced validation
        if (!email || !password) {
            yield trx.rollback();
            return res.withError("EMAIL_AND_PASSWORD_REQUIRED", 400);
        }
        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            yield trx.rollback();
            return res.withError("INVALID_EMAIL_FORMAT", 400);
        }
        // Password strength validation
        if (password.length < 8) {
            yield trx.rollback();
            return res.withError("PASSWORD_TOO_SHORT", 400);
        }
        // Check if user already exists (including inactive users)
        const existingUser = yield models_1.User.query(trx).findOne({ email });
        if (existingUser) {
            yield trx.rollback();
            // If user exists but is inactive, resend OTP instead of error
            if (existingUser.userStatus === constant_1.userStatus.inactive) {
                const newOTP = generateRandom_1.default.generateRandomNum(4).toString();
                // Update existing inactive user with new OTP
                yield models_1.User.query(trx)
                    .where({ id: existingUser.id })
                    .update({ verificationCode: newOTP });
                yield trx.commit();
                console.log(`[Dev] Resent OTP for existing inactive user ${email}: ${newOTP}`);
                return res.withData({
                    email: existingUser.email,
                    role: existingUser.role,
                    requiresVerification: true,
                    message: "Account exists but not verified. New OTP sent."
                }, "USER_EXISTS_OTP_RESENT", 200);
            }
            return res.withError("EMAIL_ALREADY_EXISTS", 409);
        }
        // Generate required values
        const verificationCode = generateRandom_1.default.generateRandomNum(4).toString();
        const encryptedPassword = yield password_1.default.encryptPassword(password);
        console.log(`[Dev] Generated OTP for new user ${email}: ${verificationCode}`);
        // Create new user
        const newUser = yield models_1.User.query(trx).insert({
            email,
            password: encryptedPassword,
            role,
            name,
            phone,
            verificationCode,
            userStatus: constant_1.userStatus.inactive,
        });
        yield trx.commit();
        return res.withData({
            email: newUser.email,
            role: newUser.role,
            requiresVerification: true,
            otp: verificationCode,
            message: "Account created successfully. Please verify your email."
        }, "AUTH_SIGNUP_SUCCESS", 201);
    }
    catch (error) {
        yield trx.rollback();
        console.error("Signup failed:", error);
        return res.withError("SIGNUP_FAILED", 500, error);
    }
});
exports.signUp = signUp;
// --- LOGIN ---
/**
 * Handles user login and session creation.
 * Forces inactive users to verify first.
 */
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const user = yield models_1.User.query().findOne({ email });
        if (!user) {
            // Return generic error to prevent enumeration of existing emails
            return res.withError("INVALID_CREDENTIALS", 401);
        }
        // 1. Handle Inactive User
        if (user.userStatus === constant_1.userStatus.inactive) {
            const code = generateRandom_1.default.generateRandomNum(4).toString();
            console.log(`[Dev] Generated new OTP for inactive user ${email}: ${code}`);
            // Update the database with a new code
            yield models_1.User.query().patch({ verificationCode: code }).where("id", user.id);
            // Send new verification code (uncomment when email service is ready)
            // await userMail.sendVerificationEmail({ email: user.email, code });
            console.log(`[Dev] New OTP for ${user.email}: ${code}`);
            return res.withError("USER_INACTIVE_VERIFY_CODE_SENT", 401, {
                message: "USER_INACTIVE_VERIFY_CODE_SENT",
                email: user.email,
                otp: code,
                requiresVerification: true
            });
        }
        // 2. Check Password
        const passwordHash = user.password;
        if (!(yield password_1.default.decryptPassword(passwordHash, password))) {
            return res.withError("INVALID_CREDENTIALS", 401);
        }
        // 3. Generate Auth Token
        const token = (0, jwt_1.signJwt)({
            userId: user.id,
            email: user.email,
            role: user.role,
            status: user.userStatus,
            purpose: "auth",
        });
        // 4. Fetch User Details with Graph
        const userData = yield models_1.User.query()
            .select("id", "email", "role", "userStatus", "name", "phone")
            .findOne({ id: user.id }) // Use the fetched user's ID
            .withGraphFetched("guest(guestDetails)")
            .modifiers({
            guestDetails(builder) {
                builder.select("roomNumber");
            },
        });
        return res.withData({
            token,
            loginDetail: Object.assign({}, userData),
            message: "Login successful"
        }, "AUTH_LOGIN_SUCCESS", 200);
    }
    catch (error) {
        console.error("Login Failed:", error);
        return res.withError("LOGIN_FAILED", 500, error);
    }
});
exports.login = login;
// --- FORGOT PASSWORD ---
/**
 * Initiates the password reset flow by sending a reset link.
 */
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const user = yield models_1.User.query().findOne({ email });
        if (!user) {
            // IMPORTANT: Return success even if user not found to prevent email enumeration
            return res.withData(null, "PASSWORD_RESET_LINK_SENT", 200);
        }
        const token = (0, jwt_1.signJwt)({
            userId: user.id,
            email: user.email,
            purpose: "password_reset",
        });
        // Adjust the URL to match your frontend route
        const resetLink = `http://localhost:5173/reset-password/${token}`;
        // Assuming userMail.sendPasswordResetEmail exists and handles missing email gracefully
        // await userMail.sendPasswordResetEmail({ email: user.email || "", link: resetLink });
        console.log(`[Dev] Password Reset Link for ${user.email}: ${resetLink}`);
        return res.withData(null, "PASSWORD_RESET_LINK_SENT", 200);
    }
    catch (error) {
        return res.withError("ForgotPassword Failed: ", 500, error);
    }
});
exports.forgotPassword = forgotPassword;
// --- RESET PASSWORD ---
/**
 * Completes the password reset using a valid JWT token.
 */
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Start transaction outside try block so it can be rolled back in catch
    const trx = yield models_1.User.startTransaction();
    try {
        const { token } = req.params;
        const { newPassword } = req.body;
        // Note: I'm making an assumption that your validateJwt throws on failure/expiry,
        // as is common practice with JWT libraries.
        const verified = (0, jwt_1.validateJwt)(token);
        const decoded = verified && verified.data ? verified.data : null;
        if (!decoded || decoded.purpose !== "password_reset" || !decoded.userId) {
            yield trx.rollback(); // Use await for rollback
            return res.withError("INVALID_OR_EXPIRED_TOKEN", 400);
        }
        const user = yield models_1.User.query(trx).findById(decoded.userId);
        if (!user) {
            yield trx.rollback(); // Use await for rollback
            return res.withError("USER_NOT_FOUND_FOR_TOKEN", 404);
        }
        // >> UPDATED: Added 'await'
        const encryptedNewPassword = yield password_1.default.encryptPassword(newPassword);
        // NOTE: Objection.js patches require the ID be passed to the patch, or the where clause to find it.
        // Also, `user.id ?? null` is safer than `user.id` if the ID is nullable, but since it's the primary key, it should be non-nullable.
        yield models_1.User.query(trx).patch({ password: encryptedNewPassword }).where("id", user.id);
        yield trx.commit();
        return res.withData(null, "PASSWORD_RESET_SUCCESS", 200);
    }
    catch (error) {
        yield trx.rollback(); // Use await for rollback
        // Handle specific JWT errors
        const errorMessage = error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "PASSWORD_RESET_FAILED";
        return res.withError(errorMessage, 400, error);
    }
});
exports.resetPassword = resetPassword;
// --- ACTIVATE USER (Verification) ---
/**
 * Activates a user account using the provided verification code.
 */
const activateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, code } = req.body;
        // 1. Update the user status
        const numUpdated = yield models_1.User.query()
            .where({
            email,
            verificationCode: code,
        })
            .update({
            verificationCode: "",
            userStatus: constant_1.userStatus.active,
        });
        if (numUpdated === 0) {
            return res.withError("INVALID_EMAIL_OR_CODE", 400);
        }
        // 2. Fetch the newly activated user data
        const user = yield models_1.User.query()
            .select("id", "email", "role", "userStatus", "name", "phone")
            .findOne({ email: email });
        if (user) {
            // 3. Generate a new authentication token
            const token = (0, jwt_1.signJwt)({
                userId: user.id,
                email: user.email,
                role: user.role,
                // userStatus should now be 'active'
                status: user.userStatus,
                purpose: "auth",
            });
            return res.withData({
                token,
                loginDetail: Object.assign({}, user),
            }, "USER_ACTIVATED", 200);
        }
        return res.withError("USER_ACTIVATED_BUT_LOGIN_FAILED", 500);
    }
    catch (error) {
        return res.withError("ActivateUser Failed:", 500, error);
    }
});
exports.activateUser = activateUser;
// --- VERIFY OTP ---
/**
 * Verifies OTP for email verification and activates user account.
 * Similar to activateUser but specifically for OTP verification flow.
 */
const verifyOTP = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { email, otp } = req.body;
        // Enhanced validation
        if (!email || !otp) {
            yield trx.rollback();
            return res.withError("EMAIL_AND_OTP_REQUIRED", 400);
        }
        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            yield trx.rollback();
            return res.withError("INVALID_EMAIL_FORMAT", 400);
        }
        // OTP format validation (should be 4 digits)
        if (!/^\d{4}$/.test(otp)) {
            yield trx.rollback();
            return res.withError("INVALID_OTP_FORMAT", 400);
        }
        // 1. Find user with matching email and OTP
        const user = yield models_1.User.query(trx)
            .where({
            email,
            verificationCode: otp,
        })
            .first();
        if (!user) {
            // Check if user exists but with different OTP
            const userExists = yield models_1.User.query(trx).findOne({ email });
            if (userExists && userExists.userStatus === constant_1.userStatus.active) {
                yield trx.rollback();
                return res.withError("USER_ALREADY_VERIFIED", 400);
            }
            else if (userExists) {
                yield trx.rollback();
                return res.withError("INVALID_OTP", 400);
            }
            else {
                yield trx.rollback();
                return res.withError("EMAIL_NOT_FOUND", 400);
            }
        }
        // Check if user is already active
        if (user.userStatus === constant_1.userStatus.active) {
            yield trx.rollback();
            return res.withError("USER_ALREADY_VERIFIED", 400);
        }
        // 2. Update user status and clear verification code (within transaction)
        yield models_1.User.query(trx)
            .where({ id: user.id })
            .update({
            verificationCode: "",
            userStatus: constant_1.userStatus.active,
        });
        // 3. Fetch updated user data (within transaction)
        const userData = yield models_1.User.query(trx)
            .select("id", "email", "role", "userStatus", "name", "phone")
            .findById(user.id)
            .withGraphFetched("guest(guestDetails)")
            .modifiers({
            guestDetails(builder) {
                builder.select("roomNumber");
            },
        });
        // 4. Generate authentication token
        const token = (0, jwt_1.signJwt)({
            userId: user.id,
            email: user.email,
            role: user.role,
            status: constant_1.userStatus.active,
            purpose: "auth",
        });
        // Commit transaction before sending response
        yield trx.commit();
        console.log(`[Debug] User ${email} verified successfully and activated`);
        return res.withData({
            token,
            loginDetail: Object.assign({}, userData),
            message: "Account verified successfully"
        }, "OTP_VERIFICATION_SUCCESS", 200);
    }
    catch (error) {
        yield trx.rollback();
        console.error("OTP Verification Failed:", error);
        return res.withError("OTP_VERIFICATION_FAILED", 500, error);
    }
});
exports.verifyOTP = verifyOTP;
// --- RESEND OTP ---
/**
 * Resends OTP verification code to inactive user's email.
 */
const resendOTP = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { email } = req.body;
        // Enhanced validation
        if (!email) {
            yield trx.rollback();
            return res.withError("EMAIL_REQUIRED", 400);
        }
        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            yield trx.rollback();
            return res.withError("INVALID_EMAIL_FORMAT", 400);
        }
        // 1. Find user by email
        const user = yield models_1.User.query(trx).findOne({ email });
        if (!user) {
            // Return success to prevent email enumeration
            console.log(`[Debug] Resend OTP requested for non-existent email: ${email}`);
            yield trx.commit();
            return res.withData({ message: "If the email exists, a new OTP has been sent" }, "OTP_RESEND_SUCCESS", 200);
        }
        // 2. Check if user is inactive (only inactive users need OTP)
        if (user.userStatus !== constant_1.userStatus.inactive) {
            yield trx.rollback();
            return res.withError("USER_ALREADY_ACTIVE", 400);
        }
        // 3. Generate new OTP
        const newOTP = generateRandom_1.default.generateRandomNum(4).toString();
        // 4. Update user with new OTP (within transaction)
        yield models_1.User.query(trx)
            .where({ id: user.id })
            .update({ verificationCode: newOTP, });
        // 5. Send OTP via email (commented out for now - uncomment when email service is ready)
        // await userMail.sendVerificationEmail({ email: user.email, code: newOTP });
        console.log(`[Dev] New OTP for ${user.email}: ${newOTP}`);
        console.log(`[Debug] OTP resent successfully for user: ${email}`);
        // Commit transaction
        yield trx.commit();
        return res.withData({
            message: "New OTP sent successfully",
            email: user.email,
            otp: newOTP // Include OTP for development (remove in production)
        }, "OTP_RESEND_SUCCESS", 200);
    }
    catch (error) {
        yield trx.rollback();
        console.error("Resend OTP Failed:", error);
        return res.withError("OTP_RESEND_FAILED", 500, error);
    }
});
exports.resendOTP = resendOTP;
// --- VALIDATE CODE ---
/**
 * Validates a verification code, typically before allowing a password change or other sensitive action.
 */
const validateCode = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { code } = req.body;
        // Assuming req.pre.user is populated by middleware checking for a valid email/auth state
        const { user } = req.pre;
        if (!user) {
            return res.withError("USER_CONTEXT_MISSING", 401);
        }
        if (code === user.verificationCode) {
            return res.withData(null, "CODE_VALIDATE_SUCCESS", 200);
        }
        else {
            return res.withError("CODE_INVALID", 406);
        }
    }
    catch (error) {
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.validateCode = validateCode;
