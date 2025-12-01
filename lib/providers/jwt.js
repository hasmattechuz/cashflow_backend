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
exports.verify = exports.findJwt = exports.validateJwt = exports.signJwt = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const config_1 = require("../config");
const keysPath = path_1.default.resolve(`${__dirname}/../../keys`);
const PRIVATE_KEY = fs_1.default.readFileSync(`${keysPath}/private-Key.key`);
const PUBLIC_KEY = fs_1.default.readFileSync(`${keysPath}/public-Key.pub`);
const signJwt = (details = null, rememberMe = false) => {
    const expiresIn = rememberMe ? config_1.auth.rememberTokenExpiry : config_1.auth.authTokenExpiry;
    if (!details) {
        return null;
    }
    const token = jsonwebtoken_1.default.sign({ data: details }, {
        key: PRIVATE_KEY,
        passphrase: config_1.auth.jwtPassphrase,
    }, {
        algorithm: "RS256",
        expiresIn,
    });
    return token;
};
exports.signJwt = signJwt;
const validateJwt = (token = "") => {
    try {
        if (token) {
            return jsonwebtoken_1.default.verify(token, PUBLIC_KEY);
        }
    }
    catch (err) {
        return null;
    }
};
exports.validateJwt = validateJwt;
const findJwt = (req) => {
    if (req.headers.authorization && req.headers.authorization.split(" ")[0] === "Bearer") {
        return req.headers.authorization.split(" ")[1];
    }
    else if (req.query && req.query.token) {
        return req.query.token;
    }
    return null;
};
exports.findJwt = findJwt;
const verify = (token) => __awaiter(void 0, void 0, void 0, function* () {
    return jsonwebtoken_1.default.verify(token, PUBLIC_KEY);
});
exports.verify = verify;
