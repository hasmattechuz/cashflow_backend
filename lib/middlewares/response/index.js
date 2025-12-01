"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
const lang_1 = __importDefault(require("./lang"));
exports.default = (req, res, next) => {
    res.withValidation = (data = []) => {
        const firstMessage = data[0].message;
        const updated = data.map((single, idx) => {
            var _a;
            return { [((_a = single === null || single === void 0 ? void 0 : single.context) === null || _a === void 0 ? void 0 : _a.key) || idx]: single.message };
        });
        const object = {
            data: updated,
            message: (0, lang_1.default)(firstMessage, "en"),
            status: 422,
        };
        return res.status(422).send(object);
    };
    res.withData = (data = null, message, status = 200) => {
        const object = {
            data,
            message: (0, lang_1.default)(message, "en"),
            status,
        };
        return res.status(status).send(object);
    };
    res.withError = (message, status = 500) => {
        let errMessage = message;
        let errorStack = null;
        if (typeof message === "object" && !!message) {
            const newMessage = message;
            status = (newMessage === null || newMessage === void 0 ? void 0 : newMessage.status) || (newMessage === null || newMessage === void 0 ? void 0 : newMessage.statusCode) || status;
            errMessage = newMessage === null || newMessage === void 0 ? void 0 : newMessage.message;
            errorStack = newMessage === null || newMessage === void 0 ? void 0 : newMessage.stack;
        }
        // Show actual error message while on the development environment.
        // Not in the prod
        errMessage = process.env.NODE_ENV === "development" ? errMessage : "GENERAL_ERROR";
        if (typeof errMessage === "string") {
            return res.status(status).send({
                message: (0, lang_1.default)(errMessage, "en"),
                status,
                stack: errorStack || undefined,
            });
        }
        return res.status(status).send({
            message: errMessage,
            status,
            stack: errorStack || undefined,
        });
    };
    req.validate = (data, validationObject) => {
        if (Array.isArray(data)) {
            return joi_1.default.array().items(validationObject).validate(data, { abortEarly: false });
        }
        return joi_1.default.object(validationObject).validate(data, { abortEarly: false });
    };
    next();
};
