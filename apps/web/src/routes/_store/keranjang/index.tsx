import { createFileRoute } from "@tanstack/react-router"
import { CartPage } from "@web/routes/_store/keranjang/_components"

export const Route = createFileRoute("/_store/keranjang/")({
	component: CartPage,
})
