import { createFileRoute } from "@tanstack/react-router"
import { proxyElectricRequest } from "@/lib/electric-proxy"

export const Route = createFileRoute("/api/shape/todos")(
	{
		server: {
			handlers: {
				GET: ({ request }: { request: Request }) => proxyElectricRequest(request, "todos"),
			},
		},
	},
)
