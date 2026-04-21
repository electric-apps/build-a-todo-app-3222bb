import { describe, it, expect } from "vitest"
import { generateValidRow, generateRowWithout } from "./helpers/schema-test-utils"
import { todoSelectSchema } from "@/db/zod-schemas"

// drizzle-zod with zod/v4 returns a compatible shape, cast for test helpers
// biome-ignore lint/suspicious/noExplicitAny: drizzle-zod v4 type compat
const schema = todoSelectSchema as any

describe("todo schema", () => {
	it("accepts a complete row", () => {
		expect(todoSelectSchema.safeParse(generateValidRow(schema)).success).toBe(true)
	})

	it("rejects without id", () => {
		expect(todoSelectSchema.safeParse(generateRowWithout(schema, "id")).success).toBe(false)
	})

	it("rejects without title", () => {
		expect(todoSelectSchema.safeParse(generateRowWithout(schema, "title")).success).toBe(false)
	})

	it("coerces date strings to Date objects", () => {
		const row = generateValidRow(schema)
		row.created_at = "2024-01-01T00:00:00.000Z"
		row.updated_at = "2024-01-01T00:00:00.000Z"
		const result = todoSelectSchema.safeParse(row)
		expect(result.success).toBe(true)
		if (result.success) {
			expect(result.data.created_at).toBeInstanceOf(Date)
			expect(result.data.updated_at).toBeInstanceOf(Date)
		}
	})
})
