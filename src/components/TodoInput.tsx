import { useState } from "react"
import { Input } from "@/components/ui/input"
import { todosCollection } from "@/db/collections/todos"
import { Plus } from "lucide-react"

export function TodoInput() {
	const [title, setTitle] = useState("")

	const handleSubmit = () => {
		const trimmed = title.trim()
		if (!trimmed) return

		todosCollection.insert({
			id: crypto.randomUUID(),
			title: trimmed,
			completed: false,
			order: Date.now(),
			created_at: new Date(),
			updated_at: new Date(),
		})
		setTitle("")
	}

	return (
		<div className="flex items-center gap-3 rounded-xl border border-[#2a2c34] bg-card p-4">
			<Plus className="h-5 w-5 text-muted-foreground" />
			<Input
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
				placeholder="What needs to be done?"
				className="border-0 bg-transparent p-0 text-sm placeholder:text-muted-foreground focus-visible:ring-0"
			/>
		</div>
	)
}
