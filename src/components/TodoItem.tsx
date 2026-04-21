import { useState, useRef, useEffect } from "react"
import { todosCollection } from "@/db/collections/todos"
import { Checkbox } from "@/components/ui/checkbox"
import { Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface TodoItemProps {
	id: string
	title: string
	completed: boolean
}

export function TodoItem({ id, title, completed }: TodoItemProps) {
	const [editing, setEditing] = useState(false)
	const [editText, setEditText] = useState(title)
	const inputRef = useRef<HTMLInputElement>(null)

	useEffect(() => {
		if (editing) {
			inputRef.current?.focus()
		}
	}, [editing])

	const handleToggle = () => {
		todosCollection.update(id, (draft) => {
			draft.completed = !draft.completed
			draft.updated_at = new Date()
		})
	}

	const handleDelete = (e: React.MouseEvent) => {
		e.stopPropagation()
		todosCollection.delete(id)
	}

	const handleSave = () => {
		const trimmed = editText.trim()
		if (trimmed && trimmed !== title) {
			todosCollection.update(id, (draft) => {
				draft.title = trimmed
				draft.updated_at = new Date()
			})
		}
		setEditing(false)
	}

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			handleSave()
		} else if (e.key === "Escape") {
			setEditText(title)
			setEditing(false)
		}
	}

	return (
		<div className="group flex items-center gap-3 border-b border-[#2a2c34] px-4 py-3 transition-colors duration-150 hover:bg-[#2a2a32]/50">
			<Checkbox
				checked={completed}
				onCheckedChange={handleToggle}
				className="h-5 w-5 rounded-full border-[#3c3f44] data-[state=checked]:border-[#d0bcff] data-[state=checked]:bg-[#d0bcff] data-[state=checked]:text-[#1b1b1f]"
			/>
			{editing ? (
				<input
					ref={inputRef}
					value={editText}
					onChange={(e) => setEditText(e.target.value)}
					onBlur={handleSave}
					onKeyDown={handleKeyDown}
					className="flex-1 bg-transparent text-sm text-foreground outline-none ring-2 ring-[#d0bcff]/50 rounded px-1"
				/>
			) : (
				<span
					onDoubleClick={() => {
						setEditText(title)
						setEditing(true)
					}}
					className={cn(
						"flex-1 cursor-default text-sm select-none",
						completed && "text-muted-foreground line-through",
					)}
				>
					{title}
				</span>
			)}
			<button
				onClick={handleDelete}
				className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-muted-foreground hover:text-[#f85149] p-1"
				aria-label="Delete todo"
			>
				<Trash2 className="h-4 w-4" />
			</button>
		</div>
	)
}
