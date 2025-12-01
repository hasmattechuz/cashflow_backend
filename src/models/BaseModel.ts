import Model from "./Model";

class BaseModel extends Model {
	createdAt!: Date;
	updatedAt!: Date;

	$beforeInsert() {
		this.createdAt = new Date();
		this.updatedAt = new Date();
	}

	$beforeUpdate() {
		this.updatedAt = new Date();
	}
}

export default BaseModel;
