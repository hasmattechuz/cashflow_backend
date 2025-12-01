"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.knex = void 0;
const objection_1 = require("objection");
const knex_1 = __importDefault(require("knex"));
const config_1 = require("../config");
const knex = (0, knex_1.default)(Object.assign({}, config_1.db.connection));
exports.knex = knex;
objection_1.Model.knex(knex);
exports.default = objection_1.Model;
