"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailValidator = void 0;
const joi_1 = __importDefault(require("joi"));
class MailValidator {
    constructor() {
        this.commonRequired = {
            to: joi_1.default.alternatives().try(joi_1.default.string(), joi_1.default.array()).required(),
            from: joi_1.default.string().required(),
            cc: joi_1.default.string(),
            subject: joi_1.default.string().required(),
        };
    }
    validate(error, rej, cb) {
        if (error) {
            rej({ message: error.details[0].message });
            return;
        }
        cb(true);
    }
    validateRaw(data, rej, cb) {
        const { error } = joi_1.default.object(Object.assign(Object.assign({}, this.commonRequired), { text: joi_1.default.string().required() })).validate(data, { abortEarly: false });
        this.validate(error, rej, cb);
    }
    validateTemplate(data, rej, cb) {
        const { error } = joi_1.default.object(Object.assign(Object.assign({}, this.commonRequired), { html: joi_1.default.string().required(), data: joi_1.default.any().optional() })).validate(data, { abortEarly: false });
        this.validate(error, rej, cb);
    }
}
exports.MailValidator = MailValidator;
