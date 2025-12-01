import { Model, RelationMappings, RelationMappingsThunk } from "objection";
import BaseModel from "./BaseModel";
import Guest from "./Guest";
import Query from "./Query";

class User extends BaseModel {
	static get tableName() {
		return "users";
	}
        
	id?: number;
	email?: string;
	password?: string;
	verificationCode?: string;
	userStatus?: string;
	role?: string;
        

	static relationMappings: RelationMappings | RelationMappingsThunk = () => {
		return {
			guest : {
				relation : Model.HasOneRelation,
				modelClass : Guest,
				join : {
					from : "users.id",
					to : "guest.userId",
				},
			},
			query : {
				relation : Model.HasManyRelation,
				modelClass : Query,
				join : {
					from : "users.id",
					to : "query.userId",
				},
			},
		};
	};
}

export default User;
