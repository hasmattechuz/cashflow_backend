import { Request, Response } from "express";
import { User } from "../../models";
import passwordHelper from "../../tokens/password";
import Guest from "../../models/Guest";
import Query from "../../models/Query";
import generateRandom from "../../config/generateRandom";
import { StorageService } from "../../common";

export const guestDetails = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		console.log(req);

		const { user } = req;
		const getUser = await User.query().where({ id: user?.id }).withGraphFetched("guest").first();
		await trx.commit();
		return res.withData(getUser, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error);
	}
};

export const updateGuest = async (req: Request, res: Response) => {
	const trx = await Guest.startTransaction();
	const storageService = new StorageService();

	try {
		const {
			gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber 
		} = req.body;
		const { user } = req;
		const userUpdated = await Guest.query(trx)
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
			.findOne({ userId: user?.id });
		const file = {
			originalname : "fake-image.jpg",
			buffer : Buffer.from("This is fake image content", "utf-8"),
			mimetype : "image/jpeg",
		};
		await storageService.uploadSingle(file, "profile", "1.Jeet.jpg");
		trx.commit();
		return res.withData(userUpdated, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};

export const changePassword = async (req: Request, res: Response) => {
	try {
		const { body, user } = req;
		const password = passwordHelper.encryptPassword(body.new_password) as string;
		await User.query()
			.patch({ password })
			.findById(user?.id || "");
		return res.withData(null, "SUCCESS", 200);
	} catch (error) {
		return res.withError("changePasswordService Catch: ", 400, error);
	}
};

export const resizedQuery = async (req: Request, res: Response) => {
	try {
		const {
			body : { description, date },
			user,
		} = req;
		const refNo = generateRandom.generateRandomNum(6);
		const insertQuery = await Query.query().insertGraph({
			userId : user?.id,
			description,
			status : "pending",
			date,
			refNo,
		});
		return res.withData(insertQuery, "SUCCESS", 200);
	} catch (error) {
		return res.withError("changePasswordService Catch: ", 400, error);
	}
};
export const editQuery = async (req: Request, res: Response) => {
	try {
		const {
			body : { description, date },
			params : { id },
		} = req;
		const insertQuery = await Query.query()
			.patch({
				description,
				date,
			})
			.where("id", id);
		return res.withData(insertQuery, "SUCCESS", 200);
	} catch (error) {
		return res.withError(`editCatch: ${error}`, 400, error);
	}
};

export const getMessage = async (req: Request, res: Response) => {
	try {
		const {
			user,
			query : { status },
		} = req;
		const getMessage = await Query.query().select().where({userId: user?.id,});
		return res.withData(getMessage, "SUCCESS", 200);
	} catch (error) {
		return res.withError("changePasswordService Catch: ", 400, error);
	}
};

export const deleteQuery = async (req: Request, res: Response) => {
	try {
		const {params: { id },} = req;
		await Query.query().deleteById(id);
		return res.withData(null, "SUCCESS", 200);
	} catch (error) {
		return res.withError("changePasswordService Catch: ", 400, error);
	}
};
