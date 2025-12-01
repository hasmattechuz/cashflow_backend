import Joi from "joi";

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

const resizedQuerySchema = {
	body : {
		date : Joi.date().required(),
		description : Joi.string().required(),
	},
};

const deleteQuerySchema = {params: {id: Joi.number().required(),},};

export default {
	updateUser,
	changePasswordSchema,
	resizedQuerySchema,
	deleteQuerySchema,
};
