import { pgTable, text, boolean, integer, timestamp } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const todos = pgTable("todos", {
	id: text("id").primaryKey().default(sql`gen_random_uuid()`),
	title: text("title").notNull(),
	completed: boolean("completed").notNull().default(false),
	order: integer("order").notNull().default(0),
	created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})
