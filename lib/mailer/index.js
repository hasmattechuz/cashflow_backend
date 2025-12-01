"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Mailer = void 0;
const Mailer_1 = __importDefault(require("./Mailer"));
exports.Mailer = Mailer_1.default;
function default_1() {
    return new Mailer_1.default();
}
exports.default = default_1;
