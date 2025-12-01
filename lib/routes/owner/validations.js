"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
const changeUserStatusSchema = { body: { email: joi_1.default.string().email().required() } };
const addUser = {
    body: {
        email: joi_1.default.string().email().required(),
        role: joi_1.default.string().required(),
        gender: joi_1.default.string().required(),
        firstName: joi_1.default.string().required(),
        lastName: joi_1.default.string().required(),
        phone: joi_1.default.string().required(),
        dob: joi_1.default.date().required(),
        address: joi_1.default.string().required(),
        pinCode: joi_1.default.number().required(),
        city: joi_1.default.string().required(),
        adharaNumber: joi_1.default.number().required(),
        roomNumber: joi_1.default.number().required(),
    },
};
const updateUser = {
    body: {
        gender: joi_1.default.string().required(),
        firstName: joi_1.default.string().required(),
        lastName: joi_1.default.string().required(),
        phone: joi_1.default.string().required(),
        dob: joi_1.default.date().required(),
        address: joi_1.default.string().required(),
        pinCode: joi_1.default.number().required(),
        city: joi_1.default.string().required(),
        adharaNumber: joi_1.default.number().required(),
        roomNumber: joi_1.default.number().required(),
    },
};
const changePasswordSchema = {
    body: {
        password: joi_1.default.string().min(8).max(20).required(),
        new_password: joi_1.default.string().min(8).max(20).required(),
        confirm_password: joi_1.default.string().valid(joi_1.default.ref("new_password")).required(),
    },
};
const updateQueryStatus = { body: { status: joi_1.default.string().required() } };
exports.default = {
    changeUserStatusSchema,
    addUser,
    updateUser,
    changePasswordSchema,
    updateQueryStatus
};
