import express from "express";
import { accessControl } from "../../middlewares/xacml";
import validate from "./validations";
import {updateGuest,
	changePassword,
	guestDetails,
	resizedQuery,
	getMessage,
	deleteQuery,
	editQuery,} from "../../services/guest/index";
import controls from "./accessControls";
import { authMiddleware } from "../../middlewares/index";
import { RoleType, roles } from "../../config/constant";

const router = express.Router();

router.patch(
	"/updateProfile",
	authMiddleware(roles.guest as RoleType),
	accessControl({
		validation : validate.updateUser,
		pre : controls.pre.updateUser,
		secondaryValidations : controls.secondaryValidation.updateUser,
	}),
	updateGuest
);

router.get("/guestDetails", authMiddleware(roles.guest as RoleType), guestDetails);

router.post(
	"/change-password",
	authMiddleware(roles.guest as RoleType),
	accessControl({
		validation : validate.changePasswordSchema,
		pre : controls.pre.changePassword,
		secondaryValidations : controls.secondaryValidation.changePassword,
	}),
	changePassword
);

router.post(
	"/resized-query",
	authMiddleware(roles.guest as RoleType),
	accessControl({
		validation : validate.resizedQuerySchema,
		pre : controls.pre.resizedQuery,
		secondaryValidations : controls.secondaryValidation.resizedQuery,
	}),
	resizedQuery
);

router.patch(
	"/edit-query/:id",
	authMiddleware(roles.guest as RoleType),
	accessControl({
		validation : validate.resizedQuerySchema,
		pre : controls.pre.updateQuery,
		secondaryValidations : controls.secondaryValidation.updateQuery,
	}),
	editQuery
);

router.delete(
	"/delete-query/:id",
	authMiddleware(roles.guest as RoleType),
	accessControl({
		validation : validate.deleteQuerySchema,
		pre : controls.pre.deleteQuery,
		secondaryValidations : controls.secondaryValidation.deleteQuery,
	}),
	deleteQuery
);

router.get("/message", authMiddleware(roles.guest as RoleType), getMessage);

export default router;
