import { createFileRoute } from "@tanstack/react-router"
import { OrderLookupPage } from "@web/routes/_store/pesanan/_components"

export const Route = createFileRoute("/_store/pesanan/")({
	component: OrderLookupPage,
})
