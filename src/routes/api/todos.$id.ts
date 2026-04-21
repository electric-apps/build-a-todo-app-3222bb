import { createFileRoute } from "@tanstack/react-router"
import { db } from "@/db"
import { todos } from "@/db/schema"
import { eq } from "drizzle-orm"
import { parseDates, generateTxId } from "@/db/utils"

const handlePatch = async ({ request, params }: { request: Request; params: { id: string } }) => {
	let rawBody: unknown
	try {
		rawBody = await request.json()
	} catch {
		return Response.json({ error: "Invalid JSON" }, { status: 400 })
	}
	const body = parseDates(rawBody as Record<string, unknown>)
	const { id: _id, created_at: _ca, updated_at: _ua, ...updates } = body

	let txid: number
	const result = await db.transaction(async (tx) => {
		txid = await generateTxId(tx)
		const [row] = await tx
			.update(todos)
			.set({ ...(updates as Record<string, unknown>), updated_at: new Date() })
			.where(eq(todos.id, params.id))
			.returning()
		return row
	})

	return Response.json({ ...result, txid: txid! })
}

const handleDelete = async ({ params }: { params: { id: string } }) => {
	let txid: number
	await db.transaction(async (tx) => {
		txid = await generateTxId(tx)
		await tx.delete(todos).where(eq(todos.id, params.id))
	})

	return Response.json({ txid: txid! })
}

const routeOptions = {
	server: {
		handlers: {
			PATCH: handlePatch,
			DELETE: handleDelete,
		},
	},
}

export const Route = createFileRoute("/api/todos/$id")(
	routeOptions,
)
