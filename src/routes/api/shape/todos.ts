import { createFileRoute } from "@tanstack/react-router"
import { proxyElectricRequest } from "@/lib/electric-proxy"

export const Route = createFileRoute("/api/shape/todos")(
	// @ts-expect-error — server.handlers types not yet in TanStack Router types
	{ server: { handlers: { GET: ({ request }: { request: Request }) => proxyElectricRequest(request, "todos") } } },
)
