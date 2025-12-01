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
exports.deleteQuery = exports.getMessage = exports.editQuery = exports.resizedQuery = exports.changePassword = exports.updateGuest = exports.guestDetails = void 0;
const models_1 = require("../../models");
const password_1 = __importDefault(require("../../tokens/password"));
const Guest_1 = __importDefault(require("../../models/Guest"));
const Query_1 = __importDefault(require("../../models/Query"));
const generateRandom_1 = __importDefault(require("../../config/generateRandom"));
const common_1 = require("../../common");
const guestDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        console.log(req);
        const { user } = req;
        const getUser = yield models_1.User.query().where({ id: user === null || user === void 0 ? void 0 : user.id }).withGraphFetched("guest").first();
        yield trx.commit();
        return res.withData(getUser, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error);
    }
});
exports.guestDetails = guestDetails;
const updateGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield Guest_1.default.startTransaction();
    const storageService = new common_1.StorageService();
    try {
        const { gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber } = req.body;
        const { user } = req;
        const userUpdated = yield Guest_1.default.query(trx)
            .patch({
            gender,
            firstName,
            lastName,
            phone,
            dob,
            address,
            pinCode,
            city,
            adharaNumber,
            roomNumber,
        })
            .findOne({ userId: user === null || user === void 0 ? void 0 : user.id });
        const file = {
            originalname: "fake-image.jpg",
            buffer: Buffer.from("This is fake image content", "utf-8"),
            mimetype: "image/jpeg",
        };
        yield storageService.uploadSingle(file, "profile", "1.Jeet.jpg");
        trx.commit();
        return res.withData(userUpdated, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.updateGuest = updateGuest;
const changePassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { body, user } = req;
        const password = password_1.default.encryptPassword(body.new_password);
        yield models_1.User.query()
            .patch({ password })
            .findById((user === null || user === void 0 ? void 0 : user.id) || "");
        return res.withData(null, "SUCCESS", 200);
    }
    catch (error) {
        return res.withError("changePasswordService Catch: ", 400, error);
    }
});
exports.changePassword = changePassword;
const resizedQuery = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { body: { description, date }, user, } = req;
        const refNo = generateRandom_1.default.generateRandomNum(6);
        const insertQuery = yield Query_1.default.query().insertGraph({
            userId: user === null || user === void 0 ? void 0 : user.id,
            description,
            status: "pending",
            date,
            refNo,
        });
        return res.withData(insertQuery, "SUCCESS", 200);
    }
    catch (error) {
        return res.withError("changePasswordService Catch: ", 400, error);
    }
});
exports.resizedQuery = resizedQuery;
const editQuery = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { body: { description, date }, params: { id }, } = req;
        const insertQuery = yield Query_1.default.query()
            .patch({
            description,
            date,
        })
            .where("id", id);
        return res.withData(insertQuery, "SUCCESS", 200);
    }
    catch (error) {
        return res.withError(`editCatch: ${error}`, 400, error);
    }
});
exports.editQuery = editQuery;
const getMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, query: { status }, } = req;
        const getMessage = yield Query_1.default.query().select().where({ userId: user === null || user === void 0 ? void 0 : user.id, });
        return res.withData(getMessage, "SUCCESS", 200);
    }
    catch (error) {
        return res.withError("changePasswordService Catch: ", 400, error);
    }
});
exports.getMessage = getMessage;
const deleteQuery = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { params: { id }, } = req;
        yield Query_1.default.query().deleteById(id);
        return res.withData(null, "SUCCESS", 200);
    }
    catch (error) {
        return res.withError("changePasswordService Catch: ", 400, error);
    }
});
exports.deleteQuery = deleteQuery;
