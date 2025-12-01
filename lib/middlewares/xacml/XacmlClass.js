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
const bluebird_1 = __importDefault(require("bluebird"));
class XacmlClass {
    constructor({ pre, validation, secondaryValidations, preRequest }) {
        this.pre = [];
        this.validation = {};
        this.secondaryValidations = [];
        this.validationErrors = [];
        this.preRequest = { pre: {} };
        this.preValidations = {};
        this.pre = pre;
        this.validation = validation;
        this.secondaryValidations = secondaryValidations;
        this.preRequest = preRequest;
    }
    deepFetch(pre) {
        return __awaiter(this, void 0, void 0, function* () {
            if (Array.isArray(pre)) {
                const data = yield bluebird_1.default.all(pre.map((inner) => this.deepFetch(inner)));
                return data;
            }
            const method = yield pre.method(this.preRequest);
            (this.preRequest.pre || {})[pre.assign] = method ? JSON.parse(JSON.stringify(method)) : null;
            return method;
        });
    }
    fetchPre() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.deepFetch(this.pre);
            return this;
        });
    }
    validatePre() {
        return __awaiter(this, void 0, void 0, function* () {
            const preValidations = this.secondaryValidations.reduce((acc, validation) => {
                const isValid = validation.method(this.preRequest);
                if (!acc.valid) {
                    return acc;
                }
                return {
                    valid: acc.valid ? isValid : acc.valid,
                    stack: validation.assign,
                };
            }, {
                valid: true,
                stack: "",
            });
            this.preValidations = preValidations;
            return this;
        });
    }
    validateRequest(request) {
        const keys = Object.keys(this.validation);
        const validationErrors = keys.reduce((acc, key) => {
            const { error } = request.validate(request[key], this.validation[key]);
            if (error) {
                return [...acc, ...error.details];
            }
            return acc;
        }, []);
        this.validationErrors = validationErrors;
        return this;
    }
}
exports.default = XacmlClass;
