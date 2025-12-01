"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("../../config");
const bcrypt_1 = __importDefault(require("bcrypt"));
const encryptPassword = (password) => {
    try {
        return bcrypt_1.default.hashSync(password, config_1.auth.passwordsaltRound);
    }
    catch (error) {
        return null;
    }
};
const decryptPassword = (hashed, string) => {
    try {
        return bcrypt_1.default.compareSync(string, hashed);
    }
    catch (error) {
        return false;
    }
};
exports.default = {
    encryptPassword, decryptPassword
};
