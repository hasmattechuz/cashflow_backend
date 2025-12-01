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
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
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
const checkAddUserPre = {
    assign: "user",
    method: (req) => {
        const { email } = req.body;
        const existingUser = models_1.User.query().findOne({ email: email });
        return existingUser || null;
    },
};
const updateUserPre = {
    assign: "updateUser",
    method: (req) => {
        var _a;
        if ((_a = req.params) === null || _a === void 0 ? void 0 : _a.id) {
            const existingUser = Guest_1.default.query().findOne({ userId: req.params.id });
            return existingUser || null;
        }
    },
};
const checkUserSecondary = {
    assign: "USER_EXIST",
    method: ({ pre: { user } = { user: models_1.User } }) => !!user,
};
const checkUser = {
    assign: "USER_EXIST",
    method: ({ pre: { user } = { user: models_1.User } }) => !user,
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
const queryStatusPre = {
    assign: "queryStatus",
    method: (req) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const userData = yield Query_1.default.query().findById((_a = req === null || req === void 0 ? void 0 : req.params) === null || _a === void 0 ? void 0 : _a.id).first();
        return userData;
    }),
};
const queryStatusSecondary = {
    assign: "QUERY_EXIST",
    method: ({ pre: { queryStatus } }) => !!queryStatus,
};
const pre = {
    addUser: [checkAddUserPre],
    updateUser: [updateUserPre],
    changePassword: [checkUserPre, checkPassowrdPre],
    updateQuery: [queryStatusPre],
};
const secondaryValidation = {
    changeUserStatus: [checkUserSecondary],
    addUser: [checkUser],
    updateUser: [updateUserSecondary],
    changePassword: [checkUserSecondary, checkPasswordSecondary, checkSamePasswordSecondary],
    updateQuery: [queryStatusSecondary],
};
exports.default = {
    pre,
    secondaryValidation,
};
