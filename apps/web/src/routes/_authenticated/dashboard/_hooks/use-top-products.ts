import { m } from "@web/libs/paraglide"
import { toTopProducts } from "@web/routes/_authenticated/dashboard/_hooks/to-top-products"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export const TOP_TAB = { revenue: "revenue", units: "units" } as const

export function useTopProducts() {
	const summary = useDashboardSummary()

	return {
		...toTopProducts(summary.dashboard),
		title: m.dashboard_top_title(),
		caption: m.dashboard_top_caption(),
		tabsLabel: m.dashboard_top_tabs_label(),
		tabs: [
			{ id: TOP_TAB.revenue, label: m.dashboard_top_tab_revenue() },
			{ id: TOP_TAB.units, label: m.dashboard_top_tab_units() },
		],
		allLabel: m.dashboard_top_all(),
		emptyDescription: m.dashboard_top_empty(),
		emptyAction: m.dashboard_empty_add_product(),
	}
}
