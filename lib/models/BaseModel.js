"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Model_1 = __importDefault(require("./Model"));
class BaseModel extends Model_1.default {
    $beforeInsert() {
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
    $beforeUpdate() {
        this.updatedAt = new Date();
    }
}
exports.default = BaseModel;
