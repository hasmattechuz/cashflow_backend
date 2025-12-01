import { Model, RelationMappings, RelationMappingsThunk } from "objection";
import BaseModel from "./BaseModel";
import User from "./User";

class Query extends BaseModel {
	static get tableName() {
		return "query";
	}

	id?: number;
	userId?: number;
	description?: string;
	status?: string;
	date?: string;
	refNo?: number;
	static relationMappings: RelationMappings | RelationMappingsThunk = () => {
		return {
			user : {
				relation : Model.BelongsToOneRelation,
				modelClass : User,
				join : {
					from : "query.userId",
					to : "users.id",
				},
			},
		};
	};
}

export default Query;
