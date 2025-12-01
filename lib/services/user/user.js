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
exports.getQueries = exports.deleteGuest = exports.updateQuery = exports.updateUser = exports.guestList = exports.addUser = exports.changeUserStatus = exports.getUserById = exports.getUser = void 0;
const models_1 = require("../../models");
const password_1 = __importDefault(require("../../tokens/password"));
const jwt_1 = require("../../providers/jwt");
const constant_1 = require("../../config/constant");
const userMail_1 = __importDefault(require("./userMail"));
const Guest_1 = __importDefault(require("../../models/Guest"));
const Query_1 = __importDefault(require("../../models/Query"));
const common_1 = require("../../common");
const getUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { id, email } = req.query;
        const getUser = yield models_1.User.query().where({
            id,
            userStatus: constant_1.userStatus.inactive,
            email,
        });
        yield trx.commit();
        return res.withData(getUser, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error);
    }
});
exports.getUser = getUser;
const getUserById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { id } = req.params;
        const getUser = yield models_1.User.query().findById(id).first().withGraphFetched("guest");
        yield trx.commit();
        return res.withData(getUser, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error);
    }
});
exports.getUserById = getUserById;
const changeUserStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { email } = req.body;
        const user = yield models_1.User.query().where({ email: email }).patch({ userStatus: constant_1.userStatus.active });
        yield trx.commit();
        return res.withData(user, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error);
    }
});
exports.changeUserStatus = changeUserStatus;
const addUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const { email, role, gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber } = req.body;
        const password = `${email.split("@")[0]}@123`;
        const encrypted = `${password_1.default.encryptPassword(password)}`;
        const userData = {
            email,
            password: encrypted,
            role,
            userStatus: "inactive",
            guest: {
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
            },
        };
        const userAdded = yield models_1.User.query(trx).insertGraph(userData);
        const token = (0, jwt_1.signJwt)({
            id: userAdded.id,
            email: userAdded.email,
            role: userAdded.role,
        });
        const link = `http://localhost:4200/auth/activation-guest?jwt=${token}`;
        const userPasswordData = {
            password: password,
            email: email,
            role: role,
            link: `${link}`,
        };
        userMail_1.default.sendMailOnUserCreated(userPasswordData); // Email sending disabled (now just logs to console)
        trx.commit();
        return res.withData(userAdded, "USER_ADDED", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.addUser = addUser;
const guestList = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    try {
        const storageService = new common_1.StorageService();
        const getGuest = (yield models_1.User.query()
            .select("email")
            .where({ role: constant_1.roles.guest })
            .withGraphFetched("guest"));
        let updatedGuests = [];
        if (getGuest.length) {
            updatedGuests = yield Promise.all(getGuest.map((guestUser) => __awaiter(void 0, void 0, void 0, function* () {
                var _a;
                if ((_a = guestUser.guest) === null || _a === void 0 ? void 0 : _a.image) {
                    guestUser.guest.imageUrl = yield storageService.getFileUrl(guestUser.guest.image, "profile");
                }
                return guestUser;
            })));
        }
        yield trx.commit();
        return res.withData(updatedGuests, "SUCCESS", 200);
    }
    catch (error) {
        yield trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.guestList = guestList;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield Guest_1.default.startTransaction();
    try {
        const { gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber } = req.body;
        const { id } = req.params;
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
            .findOne({ userId: id });
        trx.commit();
        return res.withData(userUpdated, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.updateUser = updateUser;
const updateQuery = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield Query_1.default.startTransaction();
    try {
        const { status } = req.body;
        const { id } = req.params;
        const queryUpdated = yield Query_1.default.query(trx).patch({ status: status }).where({ id });
        trx.commit();
        return res.withData(queryUpdated, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.updateQuery = updateQuery;
const deleteGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield models_1.User.startTransaction();
    const { id } = req.params;
    try {
        yield Guest_1.default.query(trx).delete().where("userId", id);
        yield models_1.User.query(trx).delete().where({ id });
        trx.commit();
        return res.withData(null, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.deleteGuest = deleteGuest;
const getQueries = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trx = yield Query_1.default.startTransaction();
    try {
        const queries = yield Query_1.default.query(trx).select().withGraphFetched("user.[guest]");
        return res.withData(queries, "SUCCESS", 200);
    }
    catch (error) {
        trx.rollback();
        return res.withError(error, 500, {});
    }
});
exports.getQueries = getQueries;
