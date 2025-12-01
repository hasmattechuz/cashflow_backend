"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const storageService_1 = __importDefault(require("./storageService"));
exports.StorageService = storageService_1.default;
function default_1() {
    return new storageService_1.default();
}
exports.default = default_1;
