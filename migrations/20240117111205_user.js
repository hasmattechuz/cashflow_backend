/** @typedef {import('knex/types').Knex} knex */

/**
 *
 * @param {knex} knex
 * @returns
 */
exports.up = function (knex) {
	return knex.schema.createTable("users", function (table) {
		table.increments("id").primary();
		table.string("email").notNullable();
		table.string("password").nullable();
		table.string("name").nullable();
		table.string("phone").nullable();
		table.string("verificationCode").nullable();
		table.enum("role", ["investor","subscriber", "guest"]).nullable();
		table.enum("userStatus", ["inactive", "active"]).defaultTo("inactive").notNullable();
		table.boolean("isDeleted").defaultTo(false);
		table.timestamp("createdAt").defaultTo(knex.fn.now()).notNullable();
		table.specificType("updatedAt", "timestamp DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP");
		table.timestamp("deletedAt").nullable();
	});
};

/**
   *
   * @param {knex} knex
   * @returns
   */
exports.down = function (knex) {
	return knex.schema.dropTable("users");
};