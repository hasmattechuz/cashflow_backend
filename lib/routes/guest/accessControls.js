"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const models_1 = require("../../models");
const Guest_1 = __importDefault(require("../../models/Guest"));
const password_1 = __importDefault(require("../../tokens/password"));
const Query_1 = __importDefault(require("../../models/Query"));
const checkUserPre = {
    assign: "user",
    method: (req) => {
        const { user } = req;
        const existingUser = models_1.User.query().findOne({ id: user === null || user === void 0 ? void 0 : user.id });
        return existingUser || null;
    },
};
const updateUserPre = {
    assign: "updateUser",
    method: (req) => {
        const { user } = req;
        const existingUser = Guest_1.default.query().findOne({ userId: user === null || user === void 0 ? void 0 : user.id });
        return existingUser || null;
    },
};
const checkUserSecondary = {
    assign: "USER_EXIST",
    method: ({ pre: { user } = { user: models_1.User } }) => !!user,
};
const updateUserSecondary = {
    assign: "USER_NOT_EXIST",
    method: ({ pre: { updateUser } }) => !!updateUser,
};
const checkPassowrdPre = {
    assign: "userData",
    method: (req) => __awaiter(void 0, void 0, void 0, function* () {
        const { user } = req;
        const userData = yield models_1.User.query().findById(user.id);
        return userData;
    }),
};
const checkPasswordSecondary = {
    assign: "INVALID_PASSWORD",
    method: ({ pre: { userData }, body }) => !!password_1.default.decryptPassword(userData.password, body.password),
};
const checkSamePasswordSecondary = {
    assign: "CHECK_SAME_PASSWORD",
    method: ({ pre: { userData }, body }) => !password_1.default.decryptPassword(userData.password, body.new_password),
};
const deleteQueryPre = {
    assign: "query",
    method: (req) => {
        const { params } = req;
        if (params === null || params === void 0 ? void 0 : params.id) {
            const existingQuery = Query_1.default.query().findOne({ id: params === null || params === void 0 ? void 0 : params.id });
            return existingQuery || null;
        }
    },
};
const deleteQuerySecondary = {
    assign: "QUERY_EXIST",
    method: ({ pre: { query } = { query: Query_1.default } }) => !!query,
};
const pre = {
    updateUser: [updateUserPre],
    changePassword: [checkUserPre, checkPassowrdPre],
    resizedQuery: [checkUserPre],
    deleteQuery: [checkUserPre, deleteQueryPre],
    updateQuery: [checkUserPre, deleteQueryPre],
};
const secondaryValidation = {
    updateUser: [updateUserSecondary],
    changePassword: [checkUserSecondary, checkPasswordSecondary, checkSamePasswordSecondary],
    resizedQuery: [checkUserSecondary],
    deleteQuery: [checkUserSecondary, deleteQuerySecondary],
    updateQuery: [checkUserSecondary, deleteQuerySecondary],
};
exports.default = {
    pre,
    secondaryValidation,
};
