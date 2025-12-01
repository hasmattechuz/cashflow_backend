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
const jwt_1 = require("../providers/jwt");
const User_1 = __importDefault(require("../models/User"));
exports.default = (req, _res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const token = (0, jwt_1.findJwt)(req);
    if (token) {
        const decoded = (0, jwt_1.validateJwt)(token);
        if ((_a = decoded === null || decoded === void 0 ? void 0 : decoded.data) === null || _a === void 0 ? void 0 : _a.userId) {
            const user = yield User_1.default.query().select("id", "role", "email", "userStatus").findById(decoded.data.userId);
            if (user) {
                req.user = user;
            }
        }
    }
    return next();
});
