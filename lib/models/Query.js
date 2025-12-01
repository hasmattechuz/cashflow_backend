"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const objection_1 = require("objection");
const BaseModel_1 = __importDefault(require("./BaseModel"));
const User_1 = __importDefault(require("./User"));
class Query extends BaseModel_1.default {
    static get tableName() {
        return "query";
    }
}
Query.relationMappings = () => {
    return {
        user: {
            relation: objection_1.Model.BelongsToOneRelation,
            modelClass: User_1.default,
            join: {
                from: "query.userId",
                to: "users.id",
            },
        },
    };
};
exports.default = Query;
