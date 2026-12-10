import { RiBox3Line, RiHistoryLine, RiLayoutGridLine, RiShoppingBag3Line } from "@remixicon/react"
import { NAV_COUNTER, type TNavCounter } from "@web/components/layout/to-nav-counts"
import { PERMISSIONS, type TPermission } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import type { ComponentType } from "react"

export const NAV_ID = {
	dashboard: "dashboard",
	products: "products",
	orders: "orders",
	audit: "audit",
} as const

export type TNavId = (typeof NAV_ID)[keyof typeof NAV_ID]

export type TNavTarget = "/dashboard" | "/products" | "/orders" | "/audit"

export type TNavItem = {
	id: TNavId
	to: TNavTarget
	label: () => string
	icon: ComponentType<{ className?: string }>
	permission: TPermission
	counter?: TNavCounter
}

export const NAV_ITEMS: TNavItem[] = [
	{
		id: NAV_ID.dashboard,
		to: "/dashboard",
		label: () => m.nav_dashboard(),
		icon: RiLayoutGridLine,
		permission: PERMISSIONS.dashboard.view,
	},
	{
		id: NAV_ID.products,
		to: "/products",
		label: () => m.nav_products(),
		icon: RiBox3Line,
		permission: PERMISSIONS.products.list,
		counter: NAV_COUNTER.products,
	},
	{
		id: NAV_ID.orders,
		to: "/orders",
		label: () => m.nav_orders(),
		icon: RiShoppingBag3Line,
		permission: PERMISSIONS.orders.list,
		counter: NAV_COUNTER.orders,
	},
	{
		id: NAV_ID.audit,
		to: "/audit",
		label: () => m.nav_audit(),
		icon: RiHistoryLine,
		permission: PERMISSIONS.audit.list,
	},
]
