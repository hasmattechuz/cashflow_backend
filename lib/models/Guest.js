"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const objection_1 = require("objection");
const BaseModel_1 = __importDefault(require("./BaseModel"));
const User_1 = __importDefault(require("./User"));
class Guest extends BaseModel_1.default {
    static get tableName() {
        return "guest";
    }
}
Guest.relationMappings = () => {
    return {
        user: {
            relation: objection_1.Model.HasOneRelation,
            modelClass: User_1.default,
            join: {
                from: "guest.userId",
                to: "user.id",
            },
        },
    };
};
exports.default = Guest;
