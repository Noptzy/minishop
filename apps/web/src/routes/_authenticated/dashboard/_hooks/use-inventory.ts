import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { dashboardLowStockQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import {
	toInventory,
	toLowStockItems,
} from "@web/routes/_authenticated/dashboard/_hooks/to-inventory"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useInventory() {
	const summary = useDashboardSummary()
	const lowStock = useSuspenseQuery(dashboardLowStockQueryOptions())

	return {
		...toInventory(summary.dashboard),
		barLabel: m.dashboard_inventory_label(),
		lowItems: toLowStockItems(lowStock.data, summary.dashboard.inventory.lowStockThreshold),
		allGoodTitle: m.dashboard_low_stock_empty(),
		healthyCaption: m.dashboard_inventory_healthy(),
	}
}
