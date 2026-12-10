import { m } from "@web/libs/paraglide"

export type TCrumb = { id: string; label: string; to?: string }

const DETAIL_SEGMENTS = 2

export function buildBreadcrumbTrail(pathname: string): TCrumb[] {
	const segments = pathname.split("/").filter(Boolean)
	const [section] = segments

	if (section === "products" && segments.length >= DETAIL_SEGMENTS) {
		return [
			{ id: "products", label: m.nav_products(), to: "/products" },
			{ id: "product-detail", label: m.nav_product_detail() },
		]
	}
	if (section === "products") return [{ id: "products", label: m.nav_products() }]
	if (section === "orders" && segments.length >= DETAIL_SEGMENTS) {
		return [
			{ id: "orders", label: m.nav_orders(), to: "/orders" },
			{ id: "order-detail", label: m.nav_order_detail() },
		]
	}
	if (section === "orders") return [{ id: "orders", label: m.nav_orders() }]
	if (section === "audit") return [{ id: "audit", label: m.nav_audit() }]
	return [{ id: "dashboard", label: m.nav_dashboard() }]
}
