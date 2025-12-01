"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const objection_1 = require("objection");
const BaseModel_1 = __importDefault(require("./BaseModel"));
const Guest_1 = __importDefault(require("./Guest"));
const Query_1 = __importDefault(require("./Query"));
class User extends BaseModel_1.default {
    static get tableName() {
        return "users";
    }
}
User.relationMappings = () => {
    return {
        guest: {
            relation: objection_1.Model.HasOneRelation,
            modelClass: Guest_1.default,
            join: {
                from: "users.id",
                to: "guest.userId",
            },
        },
        query: {
            relation: objection_1.Model.HasManyRelation,
            modelClass: Query_1.default,
            join: {
                from: "users.id",
                to: "query.userId",
            },
        },
    };
};
exports.default = User;
