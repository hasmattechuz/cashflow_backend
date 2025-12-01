import { Model, RelationMappings, RelationMappingsThunk } from "objection";
import BaseModel from "./BaseModel";
import User from "./User";

class Guest extends BaseModel {
	static get tableName() {
		return "guest";
	}

	id?: number;
	userId?: number;
	gender?: string;
	image?: string;
	firstName?: string;
	lastName?: string;
	phone?: string;
	dob?: Date;
	address?: string;
	pinCode?: number;
	city?: string;
	adharaNumber?: number;
	roomNumber?: number;
	imageUrl?:string;

	static relationMappings: RelationMappings | RelationMappingsThunk = () => {
		return {
			user : {
				relation : Model.HasOneRelation,
				modelClass : User,
				join : {
					from : "guest.userId",
					to : "user.id",
				},
			},
		};
	};
}

export default Guest;
