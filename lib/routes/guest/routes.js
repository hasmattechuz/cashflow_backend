"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const xacml_1 = require("../../middlewares/xacml");
const validations_1 = __importDefault(require("./validations"));
const index_1 = require("../../services/guest/index");
const accessControls_1 = __importDefault(require("./accessControls"));
const index_2 = require("../../middlewares/index");
const constant_1 = require("../../config/constant");
const router = express_1.default.Router();
router.patch("/updateProfile", (0, index_2.authMiddleware)(constant_1.roles.guest), (0, xacml_1.accessControl)({
    validation: validations_1.default.updateUser,
    pre: accessControls_1.default.pre.updateUser,
    secondaryValidations: accessControls_1.default.secondaryValidation.updateUser,
}), index_1.updateGuest);
router.get("/guestDetails", (0, index_2.authMiddleware)(constant_1.roles.guest), index_1.guestDetails);
router.post("/change-password", (0, index_2.authMiddleware)(constant_1.roles.guest), (0, xacml_1.accessControl)({
    validation: validations_1.default.changePasswordSchema,
    pre: accessControls_1.default.pre.changePassword,
    secondaryValidations: accessControls_1.default.secondaryValidation.changePassword,
}), index_1.changePassword);
router.post("/resized-query", (0, index_2.authMiddleware)(constant_1.roles.guest), (0, xacml_1.accessControl)({
    validation: validations_1.default.resizedQuerySchema,
    pre: accessControls_1.default.pre.resizedQuery,
    secondaryValidations: accessControls_1.default.secondaryValidation.resizedQuery,
}), index_1.resizedQuery);
router.patch("/edit-query/:id", (0, index_2.authMiddleware)(constant_1.roles.guest), (0, xacml_1.accessControl)({
    validation: validations_1.default.resizedQuerySchema,
    pre: accessControls_1.default.pre.updateQuery,
    secondaryValidations: accessControls_1.default.secondaryValidation.updateQuery,
}), index_1.editQuery);
router.delete("/delete-query/:id", (0, index_2.authMiddleware)(constant_1.roles.guest), (0, xacml_1.accessControl)({
    validation: validations_1.default.deleteQuerySchema,
    pre: accessControls_1.default.pre.deleteQuery,
    secondaryValidations: accessControls_1.default.secondaryValidation.deleteQuery,
}), index_1.deleteQuery);
router.get("/message", (0, index_2.authMiddleware)(constant_1.roles.guest), index_1.getMessage);
exports.default = router;
