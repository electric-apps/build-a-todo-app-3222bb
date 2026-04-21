import { z } from "zod/v4"
import { createSelectSchema, createInsertSchema } from "drizzle-zod"
import { todos } from "./schema"

export const todoSelectSchema = createSelectSchema(todos, {
	created_at: z.coerce.date().default(() => new Date()),
	updated_at: z.coerce.date().default(() => new Date()),
})

export const todoInsertSchema = createInsertSchema(todos, {
	created_at: z.coerce.date().default(() => new Date()),
	updated_at: z.coerce.date().default(() => new Date()),
})

export type Todo = typeof todoSelectSchema.type
export type NewTodo = typeof todoInsertSchema.type
