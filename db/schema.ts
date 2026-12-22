import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const passes = sqliteTable('passes', {
 id: text('id').primaryKey(),
 owner: text('owner').notNull(),
 device: text('device'),
 proof: text('proof'),
 created: integer('created').notNull()
});
