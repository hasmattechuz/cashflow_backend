"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const minilog_1 = __importDefault(require("minilog"));
const config_1 = require("../config");
if (config_1.app.enableLogging) {
    minilog_1.default.enable();
}
else {
    minilog_1.default.disable();
}
exports.default = (0, minilog_1.default)("SERVER");
