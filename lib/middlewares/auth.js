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
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = (roles = []) => (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!roles || !(roles || []).length) {
            return res.withError("The middleware does not have any role defined");
        }
        const allRoles = typeof roles === "string" ? [roles] : roles;
        if (!req.user) {
            return res.withError("NOT_AUTHENTICATED", 401);
        }
        const userRole = req.user.role;
        if (!allRoles.includes(userRole)) {
            return res.withError("NOT_AUTHORIZED", 403);
        }
        return next();
    }
    catch (error) {
        res.withError("auth middleware Catch:", 500, error);
    }
});
