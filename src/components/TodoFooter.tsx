import { useLiveQuery, eq, count } from "@tanstack/react-db"
import { todosCollection } from "@/db/collections/todos"
import { cn } from "@/lib/utils"
import type { FilterType } from "./TodoList"

interface TodoFooterProps {
	filter: FilterType
	onFilterChange: (filter: FilterType) => void
}

export function TodoFooter({ filter, onFilterChange }: TodoFooterProps) {
	const { data: activeCountResult = [] } = useLiveQuery((q) =>
		q
			.from({ todo: todosCollection })
			.where(({ todo }) => eq(todo.completed, false))
			.select(({ todo }) => ({
				total: count(todo.id),
			})),
	)

	const { data: completedCountResult = [] } = useLiveQuery((q) =>
		q
			.from({ todo: todosCollection })
			.where(({ todo }) => eq(todo.completed, true))
			.select(({ todo }) => ({
				total: count(todo.id),
			})),
	)

	const activeCount = activeCountResult[0]?.total ?? 0
	const completedCount = completedCountResult[0]?.total ?? 0

	const handleClearCompleted = async () => {
		const res = await fetch("/api/todos?completed=true", { method: "DELETE" })
		if (!res.ok) {
			console.error("Failed to clear completed todos:", res.status)
		}
	}

	const filters: { label: string; value: FilterType }[] = [
		{ label: "All", value: "all" },
		{ label: "Active", value: "active" },
		{ label: "Completed", value: "completed" },
	]

	return (
		<div className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
			<span>{activeCount} item{activeCount !== 1 ? "s" : ""} left</span>
			<div className="flex gap-1">
				{filters.map((f) => (
					<button
						key={f.value}
						onClick={() => onFilterChange(f.value)}
						className={cn(
							"rounded px-2 py-1 transition-colors duration-150",
							filter === f.value
								? "bg-[#d0bcff]/10 text-[#d0bcff]"
								: "hover:text-foreground",
						)}
					>
						{f.label}
					</button>
				))}
			</div>
			{completedCount > 0 ? (
				<button
					onClick={handleClearCompleted}
					className="hover:text-foreground transition-colors duration-150"
				>
					Clear completed
				</button>
			) : (
				<span className="invisible">Clear completed</span>
			)}
		</div>
	)
}
