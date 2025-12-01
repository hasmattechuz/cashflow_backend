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
exports.logout = exports.updatePassword = exports.updateDetails = exports.resetPassword = exports.forgotPassword = exports.getMe = exports.login = exports.register = void 0;
const user_model_1 = __importDefault(require("../../models/user.model"));
const errorResponse_1 = __importDefault(require("../../utils/errorResponse"));
const crypto_1 = __importDefault(require("crypto"));
// import { sendEmail } from "../../utils/sendEmail"; // Email functionality disabled
// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, email, password, role } = req.body;
        // Check if email already exists
        const existing = yield user_model_1.default.findOne({ email });
        if (existing) {
            return next(new errorResponse_1.default("Email already registered", 400));
        }
        // Create user
        const user = yield user_model_1.default.create({
            name,
            email,
            password,
            role: role || "guest",
        });
        sendTokenResponse(user, 200, res);
    }
    catch (err) {
        next(err);
    }
});
exports.register = register;
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        // Validate email & password
        if (!email || !password) {
            return next(new errorResponse_1.default("Please provide an email and password", 400));
        }
        // Check for user
        const user = yield user_model_1.default.findOne({ email }).select("+password");
        if (!user) {
            return next(new errorResponse_1.default("Invalid credentials", 401));
        }
        // Check if password matches
        const isMatch = yield user.matchPassword(password);
        if (!isMatch) {
            return next(new errorResponse_1.default("Invalid credentials", 401));
        }
        // Return token and user details in the shape expected by the new frontend
        const token = user.getSignedJwtToken();
        const loginDetail = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
        };
        res.status(200).json({
            token, loginDetail
        });
    }
    catch (err) {
        next(err);
    }
});
exports.login = login;
// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
const getMe = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_model_1.default.findById(req.user.id);
        res.status(200).json({
            success: true,
            data: user,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.getMe = getMe;
// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_model_1.default.findOne({ email: req.body.email });
        // Get reset token
        const resetToken = user.getResetPasswordToken();
        yield user.save({ validateBeforeSave: false });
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
                success: true, data: "Email sent"
            });
        }
        catch (err) {
            console.error(err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            yield user.save({ validateBeforeSave: false });
            return next(new errorResponse_1.default("Email could not be sent", 500));
        }
    }
    catch (err) {
        next(err);
    }
});
exports.forgotPassword = forgotPassword;
// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Get hashed token (param name aligned with frontend: :token)
        const resetPasswordToken = crypto_1.default.createHash("sha256").update(req.params.token).digest("hex");
        const user = yield user_model_1.default.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });
        if (!user) {
            return next(new errorResponse_1.default("Invalid token", 400));
        }
        // Set new password (field name aligned with frontend: newPassword)
        user.password = req.body.newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        yield user.save();
        sendTokenResponse(user, 200, res);
    }
    catch (err) {
        next(err);
    }
});
exports.resetPassword = resetPassword;
// @desc    Update user details
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
const updateDetails = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const fieldsToUpdate = {
            name: req.body.name,
            email: req.body.email,
        };
        const user = yield user_model_1.default.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
            new: true,
            runValidators: true,
        });
        res.status(200).json({
            success: true,
            data: user,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.updateDetails = updateDetails;
// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
const updatePassword = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_model_1.default.findById(req.user.id).select("+password");
        // Check current password
        if (!(yield user.matchPassword(req.body.currentPassword))) {
            return next(new errorResponse_1.default("Password is incorrect", 401));
        }
        user.password = req.body.newPassword;
        yield user.save();
        sendTokenResponse(user, 200, res);
    }
    catch (err) {
        next(err);
    }
});
exports.updatePassword = updatePassword;
// @desc    Logout / clear cookie
// @route   GET /api/v1/auth/logout
// @access  Private
const logout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.cookie("token", "none", {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
    });
    res.status(200).json({
        success: true,
        data: {},
    });
});
exports.logout = logout;
// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();
    const options = {
        expires: new Date(Date.now() + (process.env.JWT_COOKIE_EXPIRE ? parseInt(process.env.JWT_COOKIE_EXPIRE) : 30) * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    };
    res.status(statusCode).cookie("token", token, options).json({
        success: true,
        token,
    });
};
