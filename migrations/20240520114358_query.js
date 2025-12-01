/** @typedef {import('knex/types').Knex} knex */

/**
 *
 * @param {knex} knex
 * @returns
 */
exports.up = function (knex) {
	return knex.schema.createTable("query", table => {
		table.increments("id").primary();
		table.integer("userId").unsigned().notNullable();
		table.integer("refNo").notNullable();
		table.text("description").notNullable();
		table.date("date").notNullable();
		table.enum("status", ["pending", "resolved","canceled"]).defaultTo("pending").notNullable();
		table.timestamp("createdAt").defaultTo(knex.fn.now()).notNullable();
		table.specificType("updatedAt", "timestamp DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP");
		table.timestamp("deletedAt").nullable();
        
	
		table.index(["userId"], "query-userId");
		table.index(["id", "userId"], "query-id-userId");
	
		table.foreign(["userId"], "fk-query-userId").references(["id"]).inTable("users").onDelete("CASCADE");
	});
};
/**
   *
   * @param {knex} knex
   * @returns
   */
exports.down = function (knex) {
	return knex.schema.dropTable("query");
};