"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = exports.responseModifier = void 0;
var response_1 = require("./response");
Object.defineProperty(exports, "responseModifier", { enumerable: true, get: function () { return __importDefault(response_1).default; } });
var auth_1 = require("./auth");
Object.defineProperty(exports, "authMiddleware", { enumerable: true, get: function () { return __importDefault(auth_1).default; } });
