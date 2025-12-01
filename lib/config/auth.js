"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    authTokenExpiry: process.env.AUTH_TOKEN_EXPIRY || "7d",
    rememberTokenExpiry: process.env.REMEMBER_TOKEN_EXPIRY || "50d",
    jwtPassphrase: process.env.JWT_PASSPHRASE || "",
    appRoles: [1, 2],
    mailTokenSecret: process.env.MAIL_TOKEN_SECRET || "TestSecret",
    passwordsaltRound: 10,
    jwtTokenExpire: "30d",
};
