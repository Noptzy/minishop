import { m } from "@web/libs/paraglide"
import { toRevenueFlow } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-flow"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useRevenueFlow() {
	const summary = useDashboardSummary()

	return {
		...toRevenueFlow(summary.dashboard),
		chartLabel: m.dashboard_flow_label(),
		emptyLabel: m.dashboard_flow_empty(),
	}
}
