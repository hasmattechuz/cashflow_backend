"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    allowedHosts: (process.env.ALLOWED_HOSTS || "http://localhost:3000").split(","),
    serverUrl: process.env.SERVER_URL || "http://localhost:4200",
    enableLogging: !!process.env.ENABLE_LOGGING || false,
    enableQueryLogging: !!process.env.ENABLE_QUEry_LOG || false,
    getBaseUrlFromUrl: (url = "http://localhost:3000/") => {
        const pathArray = url.split("/");
        const protocol = pathArray[0];
        const host = pathArray[2];
        return `${protocol}//${host}`;
    },
    mailVerificationLink: "verify-email",
};
