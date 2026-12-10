import { m } from "@web/libs/paraglide"
import { toTopProducts } from "@web/routes/_authenticated/dashboard/_hooks/to-top-products"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useTopProducts() {
	const summary = useDashboardSummary()

	return { rows: toTopProducts(summary.dashboard), emptyTitle: m.dashboard_top_empty() }
}
