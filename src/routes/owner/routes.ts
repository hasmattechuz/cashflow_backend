import express from "express";
import { accessControl } from "../../middlewares/xacml";
import validate from "./validations";
import {getUser,
	changeUserStatus,
	addUser,
	guestList,
	updateUser,
	getUserById,
	deleteGuest,
	getQueries,updateQuery} from "../../services/user/index";
import controls from "./accessControls";
import { authMiddleware } from "../../middlewares/index";
import { RoleType, roles } from "../../config/constant";

const router = express.Router();

router.get("/getUser", getUser);

router.get("/getUser/:id", authMiddleware(roles.owner as RoleType), getUserById);

router.post(
	"/userActive",
	accessControl({
		validation : validate.changeUserStatusSchema,
		pre : controls.pre.changeUserStatus,
		secondaryValidations : controls.secondaryValidation.changeUserStatus,
	}),
	changeUserStatus
);

router.post(
	"/addUser",
	authMiddleware(roles.owner as RoleType),
	accessControl({
		validation : validate.addUser,
		pre : controls.pre.addUser,
		secondaryValidations : controls.secondaryValidation.addUser,
	}),
	addUser
);

router.patch(
	"/updateUser/:id",
	authMiddleware(roles.owner as RoleType),
	accessControl({
		validation : validate.updateUser,
		pre : controls.pre.updateUser,
		secondaryValidations : controls.secondaryValidation.updateUser,
	}),
	updateUser
);

router.patch(
	"/queryStatus/:id",
	authMiddleware(roles.owner as RoleType),
	accessControl({
		validation : validate.updateQueryStatus,
		pre : controls.pre.updateQuery,
		secondaryValidations : controls.secondaryValidation.updateQuery,
	}),
	updateQuery
);

router.delete("/deleteGuest/:id", authMiddleware(roles.owner as RoleType), deleteGuest);

router.get("/getGuestList", authMiddleware(roles.owner as RoleType), guestList);

router.get("/query", authMiddleware(roles.owner as RoleType), getQueries);

export default router;
