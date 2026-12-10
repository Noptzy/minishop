import { m } from "@web/libs/paraglide"
import { toRevenueChart } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-chart"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useRevenueChart() {
	const summary = useDashboardSummary()
	const chart = toRevenueChart(summary.dashboard, summary.days)

	return {
		...chart,
		chartLabel: m.dashboard_chart_label(),
		emptyTitle: m.dashboard_chart_empty_title(),
		emptyDescription: m.dashboard_chart_empty_description(),
	}
}
