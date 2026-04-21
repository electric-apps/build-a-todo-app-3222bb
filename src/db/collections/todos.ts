import { createCollection } from "@tanstack/react-db"
import { electricCollectionOptions } from "@tanstack/electric-db-collection"
import { z } from "zod/v4"
import { absoluteApiUrl } from "@/lib/client-url"

const todoSchema = z.object({
	id: z.string(),
	title: z.string(),
	completed: z.boolean(),
	order: z.number(),
	created_at: z.coerce.date(),
	updated_at: z.coerce.date(),
})

export const todosCollection = createCollection(
	electricCollectionOptions({
		id: "todos",
		schema: todoSchema,
		getKey: (row) => row.id,
		shapeOptions: {
			url: absoluteApiUrl("/api/shape/todos"),
			parser: {
				timestamptz: (date: string) => new Date(date),
			},
		},
		onInsert: async ({ transaction }) => {
			const { modified: newTodo } = transaction.mutations[0]
			const res = await fetch("/api/todos", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(newTodo),
			})
			if (!res.ok) throw new Error(`API error: ${res.status}`)
			const data = await res.json()
			return { txid: data.txid }
		},
		onUpdate: async ({ transaction }) => {
			const { modified: updated } = transaction.mutations[0]
			const res = await fetch(`/api/todos/${updated.id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(updated),
			})
			if (!res.ok) throw new Error(`API error: ${res.status}`)
			const data = await res.json()
			return { txid: data.txid }
		},
		onDelete: async ({ transaction }) => {
			const { original: deleted } = transaction.mutations[0]
			const res = await fetch(`/api/todos/${deleted.id}`, {
				method: "DELETE",
			})
			if (!res.ok) throw new Error(`API error: ${res.status}`)
			const data = await res.json()
			return { txid: data.txid }
		},
	}),
)
