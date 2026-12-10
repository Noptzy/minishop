import { m } from "@web/libs/paraglide"
import { toOrderHeatmap } from "@web/routes/_authenticated/dashboard/_hooks/to-order-heatmap"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useOrderHeatmap() {
	const summary = useDashboardSummary()

	return {
		...toOrderHeatmap(summary.dashboard),
		title: m.dashboard_heatmap_title(),
		chartLabel: m.dashboard_heatmap_label(),
		lessLabel: m.dashboard_heatmap_less(),
		moreLabel: m.dashboard_heatmap_more(),
		emptyDescription: m.dashboard_heatmap_empty(),
	}
}
