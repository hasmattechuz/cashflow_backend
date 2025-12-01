"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const xacml_1 = require("../../middlewares/xacml");
const validations_1 = __importDefault(require("./validations"));
const index_1 = require("../../services/user/index");
const accessControls_1 = __importDefault(require("./accessControls"));
const index_2 = require("../../middlewares/index");
const constant_1 = require("../../config/constant");
const router = express_1.default.Router();
router.get("/getUser", index_1.getUser);
router.get("/getUser/:id", (0, index_2.authMiddleware)(constant_1.roles.owner), index_1.getUserById);
router.post("/userActive", (0, xacml_1.accessControl)({
    validation: validations_1.default.changeUserStatusSchema,
    pre: accessControls_1.default.pre.changeUserStatus,
    secondaryValidations: accessControls_1.default.secondaryValidation.changeUserStatus,
}), index_1.changeUserStatus);
router.post("/addUser", (0, index_2.authMiddleware)(constant_1.roles.owner), (0, xacml_1.accessControl)({
    validation: validations_1.default.addUser,
    pre: accessControls_1.default.pre.addUser,
    secondaryValidations: accessControls_1.default.secondaryValidation.addUser,
}), index_1.addUser);
router.patch("/updateUser/:id", (0, index_2.authMiddleware)(constant_1.roles.owner), (0, xacml_1.accessControl)({
    validation: validations_1.default.updateUser,
    pre: accessControls_1.default.pre.updateUser,
    secondaryValidations: accessControls_1.default.secondaryValidation.updateUser,
}), index_1.updateUser);
router.patch("/queryStatus/:id", (0, index_2.authMiddleware)(constant_1.roles.owner), (0, xacml_1.accessControl)({
    validation: validations_1.default.updateQueryStatus,
    pre: accessControls_1.default.pre.updateQuery,
    secondaryValidations: accessControls_1.default.secondaryValidation.updateQuery,
}), index_1.updateQuery);
router.delete("/deleteGuest/:id", (0, index_2.authMiddleware)(constant_1.roles.owner), index_1.deleteGuest);
router.get("/getGuestList", (0, index_2.authMiddleware)(constant_1.roles.owner), index_1.guestList);
router.get("/query", (0, index_2.authMiddleware)(constant_1.roles.owner), index_1.getQueries);
exports.default = router;
