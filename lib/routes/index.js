"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const routes_1 = __importDefault(require("./auth/routes"));
const roles_1 = __importDefault(require("./roles")); // Make sure this import is correct
const routes_2 = __importDefault(require("./profile/routes"));
const router = (0, express_1.Router)();
// Mount routers
router.use("/auth", routes_1.default);
router.use("/roles", roles_1.default);
router.use("/profile", routes_2.default);
exports.default = router;
