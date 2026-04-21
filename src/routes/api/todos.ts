import { createFileRoute } from "@tanstack/react-router"
import { db } from "@/db"
import { todos } from "@/db/schema"
import { eq } from "drizzle-orm"
import { generateTxId } from "@/db/utils"
import { todoInsertSchema } from "@/db/zod-schemas"

const handlePost = async ({ request }: { request: Request }) => {
	let rawBody: unknown
	try {
		rawBody = await request.json()
	} catch {
		return Response.json({ error: "Invalid JSON" }, { status: 400 })
	}
	const parsed = todoInsertSchema.safeParse(rawBody)
	if (!parsed.success) {
		return Response.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 400 })
	}
	const { created_at, updated_at, ...rest } = parsed.data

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

export const Route = createFileRoute("/api/todos")(
	routeOptions,
)
