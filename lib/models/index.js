"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.knex = exports.Modal = exports.User = void 0;
var User_1 = require("./User");
Object.defineProperty(exports, "User", { enumerable: true, get: function () { return __importDefault(User_1).default; } });
// Base level export
var Model_1 = require("./Model");
Object.defineProperty(exports, "Modal", { enumerable: true, get: function () { return __importDefault(Model_1).default; } });
var Model_2 = require("./Model");
Object.defineProperty(exports, "knex", { enumerable: true, get: function () { return Model_2.knex; } });
