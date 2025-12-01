/** @typedef {import('knex/types').Knex} knex */

/**
 *
 * @param {knex} knex
 * @returns
 */
exports.up = function (knex) {
	return knex.schema.createTable("guest", table => {
		table.increments("id").primary();
		table.integer("userId").unsigned().notNullable();
		table.enum("gender", ["male", "female", "other"]).nullable();
		table.text("image").nullable();
		table.string("firstName").nullable();
		table.string("lastName").nullable();
		table.string("phone").nullable();
		table.date("dob").nullable();
		table.text("address").nullable();
		table.integer("pinCode").nullable();
		table.string("city").nullable();
		table.string("adharaNumber").nullable();
		table.integer("roomNumber").nullable();
		table.timestamp("createdAt").defaultTo(knex.fn.now()).notNullable();
		table.specificType("updatedAt", "timestamp DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP");
		table.timestamp("deletedAt").nullable();
	
		table.index(["userId"], "guest-userId");
		table.index(["id", "userId"], "guest-id-userId");
	
		table.foreign(["userId"], "fk-guest-userId").references(["id"]).inTable("users").onDelete("CASCADE");
	});
};
/**
   *
   * @param {knex} knex
   * @returns
   */
exports.down = function (knex) {
	return knex.schema.dropTable("guest");
};