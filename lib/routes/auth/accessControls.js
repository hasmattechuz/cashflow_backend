"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSubscriber = exports.isInvestor = exports.isAdmin = void 0;
const errorResponse_1 = __importDefault(require("../../utils/errorResponse"));
// Role-based access control middleware
const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return next(new errorResponse_1.default("Not authorized to access this route", 403));
    }
    next();
};
exports.isAdmin = isAdmin;
const isInvestor = (req, res, next) => {
    if (req.user.role !== "investor") {
        return next(new errorResponse_1.default("Not authorized to access this route", 403));
    }
    next();
};
exports.isInvestor = isInvestor;
const isSubscriber = (req, res, next) => {
    if (req.user.role !== "subscriber") {
        return next(new errorResponse_1.default("Not authorized to access this route", 403));
    }
    next();
};
exports.isSubscriber = isSubscriber;
