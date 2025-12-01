/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { User } from "../../models";
import { Pre, SecondaryValidation } from "../../middlewares/xacml";
import Guest from "../../models/Guest";
import passwordHelper from "../../tokens/password";
import Query from "../../models/Query";

const checkUserPre: Pre = {
	assign : "user",
	method : (req) => {
		const { user } = req;
		const existingUser = User.query().findOne({ id: user?.id });
		return existingUser || null;
	},
};

const checkAddUserPre: Pre = {
	assign : "user",
	method : (req) => {
		const { email } = req.body;
		const existingUser = User.query().findOne({ email: email });
		return existingUser || null;
	},
};

const updateUserPre: Pre = {
	assign : "updateUser",
	method : (req) => {
		if (req.params?.id) {
			const existingUser = Guest.query().findOne({ userId: req.params.id });
			return existingUser || null;
		}
	},
};

const checkUserSecondary: SecondaryValidation = {
	assign : "USER_EXIST",
	method : ({ pre: { user } = { user: User } }) => !!user,
};

const checkUser: SecondaryValidation = {
	assign : "USER_EXIST",
	method : ({ pre: { user } = { user: User } }) => !user,
};

const updateUserSecondary: SecondaryValidation = {
	assign : "USER_NOT_EXIST",
	method : ({ pre: { updateUser } }) => !!updateUser,
};

const checkPassowrdPre: Pre = {
	assign : "userData",
	method : async (req) => {
		const { user } = req;
		const userData = await User.query().findById(user!.id);
		return userData;
	},
};

const checkPasswordSecondary: SecondaryValidation = {
	assign : "INVALID_PASSWORD",
	method : ({ pre: { userData }, body }) => !!passwordHelper.decryptPassword(userData.password, body.password),
};

const checkSamePasswordSecondary: SecondaryValidation = {
	assign : "CHECK_SAME_PASSWORD",
	method : ({ pre: { userData }, body }) => !passwordHelper.decryptPassword(userData.password, body.new_password),
};
const queryStatusPre: Pre = {
	assign : "queryStatus",
	method : async (req) => {
		const userData = await Query.query().findById(req?.params?.id!).first();
		return userData;
	},
};

const queryStatusSecondary: SecondaryValidation = {
	assign : "QUERY_EXIST",
	method : ({ pre: { queryStatus } }) => !!queryStatus,
};
const pre: {
  [key: string]: Pre[];
} = {
	addUser : [checkAddUserPre],
	updateUser : [updateUserPre],
	changePassword : [checkUserPre, checkPassowrdPre],
	updateQuery : [queryStatusPre],
};

const secondaryValidation: {
  [key: string]: SecondaryValidation[];
} = {
	changeUserStatus : [checkUserSecondary],
	addUser : [checkUser],
	updateUser : [updateUserSecondary],
	changePassword : [checkUserSecondary, checkPasswordSecondary, checkSamePasswordSecondary],
	updateQuery : [queryStatusSecondary],
};

export default {
	pre,
	secondaryValidation,
};
