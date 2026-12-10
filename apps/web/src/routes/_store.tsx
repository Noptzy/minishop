import { createFileRoute } from "@tanstack/react-router"
import { StoreLayout } from "@web/components/store"

export const Route = createFileRoute("/_store")({
	component: StoreLayout,
})
