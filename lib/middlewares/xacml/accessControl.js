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
const lang_1 = __importDefault(require("./lang"));
const XacmlClass_1 = __importDefault(require("./XacmlClass"));
exports.default = ({ pre = [], validation, secondaryValidations }) => (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { body, params, query, user, headers } = req;
        const xacml = new XacmlClass_1.default({
            pre,
            validation,
            secondaryValidations,
            preRequest: {
                body,
                params,
                query,
                user,
                headers,
                pre: {},
            },
        });
        // There is a minor posibility where we do not need of validation
        // like when we are fetching list of records, where no pagination
        // involved or anything else we need from body, params or query
        // We can pass null or nothing for the validation part and it will
        // skip the entire validation section.
        if (validation) {
            xacml.validateRequest(req);
            if (xacml.validationErrors.length) {
                return res.withValidation(xacml.validationErrors);
            }
        }
        // This will make sure the pre methods assigned
        // and also that they are validated against our
        // secondaryValidations.
        if ((pre || []).length) {
            const xacmlRequest = yield (yield xacml.fetchPre()).validatePre();
            if (!xacmlRequest.preValidations.valid) {
                throw {
                    status: 400,
                    message: (0, lang_1.default)(xacml.preValidations.stack || "", "en"),
                    stack: xacmlRequest.preValidations.stack,
                };
            }
            req.pre = xacmlRequest.preRequest.pre;
        }
        return next();
    }
    catch (error) {
        return res.withError(error, 400);
    }
});
