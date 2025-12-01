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

const updateUserPre: Pre = {
	assign : "updateUser",
	method : (req) => {
		const { user } = req;
		const existingUser = Guest.query().findOne({ userId: user?.id });
		return existingUser || null;
	},
};

const checkUserSecondary: SecondaryValidation = {
	assign : "USER_EXIST",
	method : ({ pre: { user } = { user: User } }) => !!user,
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

const deleteQueryPre: Pre = {
	assign : "query",
	method : (req) => {
		const { params } = req;
		if (params?.id) {
			const existingQuery = Query.query().findOne({ id: params?.id });
			return existingQuery || null;
		}
	},
};

const deleteQuerySecondary: SecondaryValidation = {
	assign : "QUERY_EXIST",
	method : ({ pre: { query } = { query: Query } }) => !!query,
};

const pre: {
  [key: string]: Pre[];
} = {
	updateUser : [updateUserPre],
	changePassword : [checkUserPre, checkPassowrdPre],
	resizedQuery : [checkUserPre],
	deleteQuery : [checkUserPre, deleteQueryPre],
	updateQuery : [checkUserPre, deleteQueryPre],
};

const secondaryValidation: {
  [key: string]: SecondaryValidation[];
} = {
	updateUser : [updateUserSecondary],
	changePassword : [checkUserSecondary, checkPasswordSecondary, checkSamePasswordSecondary],
	resizedQuery : [checkUserSecondary],
	deleteQuery : [checkUserSecondary, deleteQuerySecondary],
	updateQuery : [checkUserSecondary, deleteQuerySecondary],
};

export default {
	pre,
	secondaryValidation,
};
