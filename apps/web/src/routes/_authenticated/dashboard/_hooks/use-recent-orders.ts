import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { dashboardRecentOrdersQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { toRecentOrders } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"
import { formatNumber } from "@web/utils"

export function useRecentOrders() {
	const summary = useDashboardSummary()
	const orders = useSuspenseQuery(dashboardRecentOrdersQueryOptions())
	const today = Math.max(0, summary.dashboard.daily.at(-1)?.orders ?? 0)

	return {
		orders: toRecentOrders(orders.data, new Date()),
		title: m.dashboard_recent_orders_title(),
		headline: m.dashboard_orders_today({ count: formatNumber(today) }),
		caption: m.dashboard_recent_orders_caption(),
		allLabel: m.dashboard_recent_orders_all(),
		columns: {
			order: m.dashboard_orders_col_order(),
			buyer: m.dashboard_orders_col_buyer(),
			total: m.dashboard_orders_col_total(),
			time: m.dashboard_orders_col_time(),
		},
		emptyDescription: m.dashboard_recent_orders_empty(),
		emptyAction: m.dashboard_empty_view_store(),
	}
}
