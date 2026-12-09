import { m } from "@web/libs/paraglide"
import { toProductFunnel } from "@web/routes/_authenticated/dashboard/_hooks/to-product-funnel"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useProductFunnel() {
	const summary = useDashboardSummary()

	return {
		...toProductFunnel(summary.dashboard),
		chartLabel: m.dashboard_funnel_label(),
		emptyLabel: m.dashboard_funnel_empty(),
	}
}
