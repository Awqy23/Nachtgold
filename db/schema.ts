import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const passes = sqliteTable('passes', {
 id: text('id').primaryKey(),
 owner: text('owner').notNull(),
 device: text('device'),
 proof: text('proof'),
 created: integer('created').notNull()
});

export const rooms = sqliteTable('rooms', {
 code: text('code').primaryKey(),
 host: text('host').notNull(),
 guest: text('guest'),
 epoch: integer('epoch').notNull().default(0),
 htime: integer('htime').notNull(),
 gtime: integer('gtime').notNull().default(0),
 hseq: integer('hseq').notNull().default(0),
 gseq: integer('gseq').notNull().default(0),
 frame: text('frame').notNull().default('{}'),
 peer: text('peer').notNull().default('{}'),
 shop: text('shop').notNull().default('{}')
});
