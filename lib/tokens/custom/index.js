"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decodeToken = exports.generateToken = void 0;
const config_1 = require("../../config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateToken = (details, expiresIn = "2d") => {
    return jsonwebtoken_1.default.sign(details, config_1.auth.mailTokenSecret, { expiresIn });
};
exports.generateToken = generateToken;
const decodeToken = (token) => {
    try {
        const decode = jsonwebtoken_1.default.verify(token, config_1.auth.mailTokenSecret);
        return decode;
    }
    catch (_err) {
        return null;
    }
};
exports.decodeToken = decodeToken;
