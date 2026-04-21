import { useState } from "react"
import { TodoInput } from "./TodoInput"
import { TodoList } from "./TodoList"
import { TodoFooter } from "./TodoFooter"
import type { FilterType } from "./TodoList"

export function TodoApp() {
	const [filter, setFilter] = useState<FilterType>("all")

	return (
		<div className="min-h-screen flex flex-col bg-background">
			<main className="flex-1 flex flex-col items-center px-4 py-12">
				<div className="w-full max-w-lg">
					<h1 className="text-3xl font-bold tracking-tight text-center mb-8">
						todos
					</h1>
					<div className="rounded-xl border border-[#2a2c34] bg-card overflow-hidden">
						<TodoInput />
						<TodoList filter={filter} />
						<TodoFooter filter={filter} onFilterChange={setFilter} />
					</div>
				</div>
			</main>
			<footer className="border-t border-[#2a2c34] py-6 mt-auto">
				<div className="container mx-auto max-w-5xl px-4 flex items-center justify-between text-xs text-muted-foreground">
					<div className="flex items-center gap-2">
						<svg className="h-4 w-4" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
							<path d="M106.992 16.1244C107.711 15.4029 108.683 15 109.692 15H170L84.0082 101.089C83.2888 101.811 82.3171 102.213 81.3081 102.213H21L106.992 16.1244Z" fill="#d0bcff" />
							<path d="M96.4157 104.125C96.4157 103.066 97.2752 102.204 98.331 102.204H170L96.4157 176V104.125Z" fill="#d0bcff" />
						</svg>
						<span>Built with <a href="https://electric-sql.com" target="_blank" rel="noopener noreferrer" className="text-[#d0bcff] hover:underline">Electric</a></span>
					</div>
					<span>&copy; {new Date().getFullYear()} Electric SQL</span>
				</div>
			</footer>
		</div>
	)
}
