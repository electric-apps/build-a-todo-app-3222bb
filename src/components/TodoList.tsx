import { useLiveQuery, eq } from "@tanstack/react-db"
import { todosCollection } from "@/db/collections/todos"
import { TodoItem } from "./TodoItem"

export type FilterType = "all" | "active" | "completed"

interface TodoListProps {
	filter: FilterType
}

export function TodoList({ filter }: TodoListProps) {
	const { data: allTodos = [] } = useLiveQuery((q) =>
		q
			.from({ todo: todosCollection })
			.orderBy(({ todo }) => todo.order, "asc"),
	)

	const { data: activeTodos = [] } = useLiveQuery((q) =>
		q
			.from({ todo: todosCollection })
			.where(({ todo }) => eq(todo.completed, false))
			.orderBy(({ todo }) => todo.order, "asc"),
	)

	const { data: completedTodos = [] } = useLiveQuery((q) =>
		q
			.from({ todo: todosCollection })
			.where(({ todo }) => eq(todo.completed, true))
			.orderBy(({ todo }) => todo.order, "asc"),
	)

	const todos = filter === "active" ? activeTodos : filter === "completed" ? completedTodos : allTodos

	if (todos.length === 0 && filter === "all") {
		return (
			<div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
				<p className="text-sm">What needs to be done?</p>
				<p className="text-xs mt-1">Add a todo above to get started</p>
			</div>
		)
	}

	return (
		<div>
			{todos.map((todo) => (
				<TodoItem
					key={todo.id}
					id={todo.id}
					title={todo.title}
					completed={todo.completed}
				/>
			))}
		</div>
	)
}
