import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { dashboardRecentOrdersQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { toRecentOrders } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"

export function useRecentOrders() {
	const orders = useSuspenseQuery(dashboardRecentOrdersQueryOptions())

	return { orders: toRecentOrders(orders.data), emptyTitle: m.dashboard_recent_orders_empty() }
}
