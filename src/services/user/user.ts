import { Request, Response } from "express";
import { User } from "../../models";
import passwordHelper from "../../tokens/password";
import { signJwt } from "../../providers/jwt";
import { roles, userStatus } from "../../config/constant";
import userMail from "./userMail";
import Guest from "../../models/Guest";
import Query from "../../models/Query";
import { StorageService } from "../../common";
interface GuestUser extends User {
  guest?: {
    image?: string;
    imageUrl?: string;
  };
}
export const getUser = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		const { id, email } = req.query;
		const getUser = await User.query().where({
			id,
			userStatus : userStatus.inactive,
			email,
		});
		await trx.commit();
		return res.withData(getUser, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error);
	}
};

export const getUserById = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		const { id } = req.params;
		const getUser = await User.query().findById(id).first().withGraphFetched("guest");
		await trx.commit();
		return res.withData(getUser, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error);
	}
};

export const changeUserStatus = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		const { email } = req.body;
		const user = await User.query().where({ email: email }).patch({ userStatus: userStatus.active });
		await trx.commit();
		return res.withData(user, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error);
	}
};

export const addUser = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		const {
			email, role, gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber 
		} =
      req.body;
		const password = `${email.split("@")[0]}@123`;
		const encrypted = `${passwordHelper.encryptPassword(password)}`;
		const userData = {
			email,
			password : encrypted,
			role,
			userStatus : "inactive",
			guest : {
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
		const userAdded = await User.query(trx).insertGraph(userData);
		const token = signJwt({
			id : userAdded.id,
			email : userAdded.email,
			role : userAdded.role,
		});
		const link = `http://localhost:4200/auth/activation-guest?jwt=${token}`;
		const userPasswordData = {
			password : password,
			email : email,
			role : role,
			link : `${link}`,
		};
		userMail.sendMailOnUserCreated(userPasswordData); // Email sending disabled (now just logs to console)

		trx.commit();
		return res.withData(userAdded, "USER_ADDED", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};

export const guestList = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	try {
		const storageService = new StorageService();

		const getGuest = (await User.query()
			.select("email")
			.where({ role: roles.guest })
			.withGraphFetched("guest")) as GuestUser[];

		let updatedGuests: GuestUser[] = [];
		if (getGuest.length) {
			updatedGuests = await Promise.all(
				getGuest.map(async (guestUser) => {
					if (guestUser.guest?.image) {
						guestUser.guest.imageUrl = await storageService.getFileUrl(guestUser.guest.image, "profile");
					}
					return guestUser;
				})
			);
		}

		await trx.commit();
		return res.withData(updatedGuests, "SUCCESS", 200);
	} catch (error) {
		await trx.rollback();
		return res.withError(error, 500, {});
	}
};

export const updateUser = async (req: Request, res: Response) => {
	const trx = await Guest.startTransaction();
	try {
		const {
			gender, firstName, lastName, phone, dob, address, pinCode, city, adharaNumber, roomNumber 
		} = req.body;
		const { id } = req.params;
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
			.findOne({ userId: id });

		trx.commit();
		return res.withData(userUpdated, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};

export const updateQuery = async (req: Request, res: Response) => {
	const trx = await Query.startTransaction();
	try {
		const { status } = req.body;
		const { id } = req.params;
		const queryUpdated = await Query.query(trx).patch({ status: status }).where({ id });

		trx.commit();
		return res.withData(queryUpdated, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};

export const deleteGuest = async (req: Request, res: Response) => {
	const trx = await User.startTransaction();
	const { id } = req.params;
	try {
		await Guest.query(trx).delete().where("userId", id);
		await User.query(trx).delete().where({ id });
		trx.commit();
		return res.withData(null, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};
export const getQueries = async (req: Request, res: Response) => {
	const trx = await Query.startTransaction();
	try {
		const queries = await Query.query(trx).select().withGraphFetched("user.[guest]");
		return res.withData(queries, "SUCCESS", 200);
	} catch (error) {
		trx.rollback();
		return res.withError(error, 500, {});
	}
};
