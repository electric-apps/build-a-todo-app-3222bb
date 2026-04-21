import { createFileRoute } from "@tanstack/react-router"
import { db } from "@/db"
import { todos } from "@/db/schema"
import { eq } from "drizzle-orm"
import { parseDates, generateTxId } from "@/db/utils"

const handlePost = async ({ request }: { request: Request }) => {
	const body = parseDates(await request.json())
	const { created_at: _ca, updated_at: _ua, ...rest } = body

	let txid: number
	const result = await db.transaction(async (tx) => {
		txid = await generateTxId(tx)
		const [row] = await tx.insert(todos).values(rest).returning()
		return row
	})

	return Response.json({ ...result, txid: txid! })
}

const handleDelete = async ({ request }: { request: Request }) => {
	const url = new URL(request.url)
	const completed = url.searchParams.get("completed")

	if (completed === "true") {
		let txid: number
		await db.transaction(async (tx) => {
			txid = await generateTxId(tx)
			await tx.delete(todos).where(eq(todos.completed, true))
		})
		return Response.json({ txid: txid! })
	}

	return Response.json({ error: "Missing query param" }, { status: 400 })
}

const routeOptions = {
	server: {
		handlers: {
			POST: handlePost,
			DELETE: handleDelete,
		},
	},
}

// @ts-expect-error — server.handlers types not yet in TanStack Router types
export const Route = createFileRoute("/api/todos")(routeOptions)
