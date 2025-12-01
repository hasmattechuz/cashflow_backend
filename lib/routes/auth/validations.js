"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateResetPassword = exports.validateForgotPassword = exports.validateLogin = exports.validateRegister = void 0;
// /Users/techuz/Downloads/cashflow_backend/src/routes/auth/validations.ts
const express_validator_1 = require("express-validator");
const errorResponse_1 = __importDefault(require("../../utils/errorResponse"));
exports.validateRegister = [
    (0, express_validator_1.check)("name", "Please add name").not().isEmpty(),
    (0, express_validator_1.check)("email", "Please include a valid email").isEmail(),
    (0, express_validator_1.check)("password", "Please enter a password with 6 or more characters").isLength({ min: 6 }),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next(new errorResponse_1.default(errors.array()[0].msg, 400));
        }
        next();
    },
];
exports.validateLogin = [
    (0, express_validator_1.check)("email", "Please include a valid email").isEmail(),
    (0, express_validator_1.check)("password", "Password is required").exists(),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next(new errorResponse_1.default(errors.array()[0].msg, 400));
        }
        next();
    },
];
exports.validateForgotPassword = [
    (0, express_validator_1.check)("email", "Please include a valid email").isEmail(),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next(new errorResponse_1.default(errors.array()[0].msg, 400));
        }
        next();
    },
];
exports.validateResetPassword = [
    (0, express_validator_1.check)("password", "Please enter a password with 6 or more characters").isLength({ min: 6 }),
    (req, res, next) => {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return next(new errorResponse_1.default(errors.array()[0].msg, 400));
        }
        next();
    },
];
