import Joi from "joi";

const changeUserStatusSchema = { body: { email: Joi.string().email().required() } };
const addUser = {
	body : {
		email : Joi.string().email().required(),
		role : Joi.string().required(),
		gender : Joi.string().required(),
		firstName : Joi.string().required(),
		lastName : Joi.string().required(),
		phone : Joi.string().required(),
		dob : Joi.date().required(),
		address : Joi.string().required(),
		pinCode : Joi.number().required(),
		city : Joi.string().required(),
		adharaNumber : Joi.number().required(),
		roomNumber : Joi.number().required(),
	},
};
const updateUser = {
	body : {
		gender : Joi.string().required(),
		firstName : Joi.string().required(),
		lastName : Joi.string().required(),
		phone : Joi.string().required(),
		dob : Joi.date().required(),
		address : Joi.string().required(),
		pinCode : Joi.number().required(),
		city : Joi.string().required(),
		adharaNumber : Joi.number().required(),
		roomNumber : Joi.number().required(),
	},
};

const changePasswordSchema = {
	body : {
		password : Joi.string().min(8).max(20).required(),
		new_password : Joi.string().min(8).max(20).required(),
		confirm_password : Joi.string().valid(Joi.ref("new_password")).required(),
	},
};

const updateQueryStatus = {body: {status: Joi.string().required()}};

export default {
	changeUserStatusSchema,
	addUser,
	updateUser,
	changePasswordSchema,
	updateQueryStatus
};
