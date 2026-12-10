import { m } from "@web/libs/paraglide"
import { toProductFunnel } from "@web/routes/_authenticated/dashboard/_hooks/to-product-funnel"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useProductFunnel() {
	const summary = useDashboardSummary()

	return {
		...toProductFunnel(summary.dashboard),
		title: m.dashboard_funnel_title(),
		suffix: m.dashboard_funnel_suffix(),
		caption: m.dashboard_funnel_caption(),
		chartLabel: m.dashboard_funnel_label(),
		emptyDescription: m.dashboard_funnel_empty(),
		emptyAction: m.dashboard_empty_add_product(),
	}
}
