import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber } from "@web/utils"

export const NAV_COUNTER = {
	products: "products",
	orders: "orders",
} as const

export type TNavCounter = (typeof NAV_COUNTER)[keyof typeof NAV_COUNTER]

export type TNavCount = {
	text: string
	label: string
	isNew: boolean
}

export type TNavCounts = Partial<Record<TNavCounter, TNavCount>>

export function toNavCounts(dashboard: TDashboard | undefined): TNavCounts {
	if (dashboard === undefined) return {}

	const active = Math.max(0, dashboard.inventory.activeProducts)
	const today = Math.max(0, dashboard.daily.at(-1)?.orders ?? 0)
	const counts: TNavCounts = {
		products: {
			text: formatNumber(active),
			label: m.layout_active_products_label({ count: formatNumber(active) }),
			isNew: false,
		},
	}

	if (today > 0) {
		counts.orders = {
			text: m.layout_new_orders({ count: formatNumber(today) }),
			label: m.layout_new_orders_label({ count: formatNumber(today) }),
			isNew: true,
		}
	}

	return counts
}
