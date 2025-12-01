import { auth } from "../../config";
import bcrypt from "bcrypt";

const encryptPassword = (password: string) => {
	try {
		return bcrypt.hashSync(password, auth.passwordsaltRound);
	} catch (error) {
		return null;
	}
};

const decryptPassword = (hashed: string, string: string) => {
	try {
		return bcrypt.compareSync(string, hashed);
	} catch (error) {
		return false;
	}
};

export default {
	encryptPassword, decryptPassword 
};
