import { NextFunction, Request, Response } from "express";
import { validateJwt, findJwt } from "../providers/jwt";
import User from "../models/User";
import { JwtPayload } from "jsonwebtoken";

type ExpectedUserType = {
  id: number;
  role: "owner" | "guest";
  email: string;
  userStatus: string;
};

export default async (req: Request, _res: Response, next: NextFunction) => {
	const token = findJwt(req);
	if (token) {
		const decoded = validateJwt(token) as JwtPayload;
		if (decoded?.data?.userId) {
			const user = await User.query().select("id", "role", "email", "userStatus").findById(decoded.data.userId);
			if (user) {
				req.user = user as unknown as ExpectedUserType;
			}
		}
	}

	return next();
};
