import { m } from "@web/libs/paraglide"
import { toRevenueFlow } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-flow"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useRevenueFlow() {
	const summary = useDashboardSummary()

	return {
		...toRevenueFlow(summary.dashboard),
		title: m.dashboard_flow_title(),
		caption: m.dashboard_flow_caption(),
		chartLabel: m.dashboard_flow_label(),
		sourceHeading: m.dashboard_flow_sources(),
		targetHeading: m.dashboard_flow_targets(),
		emptyDescription: m.dashboard_flow_empty(),
	}
}
