import { useSelector } from "@tanstack/react-store"
import { m } from "@web/libs/paraglide"
import { toRevenueChart } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-chart"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"
import {
	revenueHoverStore,
	setRevenueHover,
} from "@web/routes/_authenticated/dashboard/_stores/revenue-hover-store"

export function useRevenueChart() {
	const summary = useDashboardSummary()
	const chart = toRevenueChart(summary.dashboard, summary.days)
	const hovered = useSelector(revenueHoverStore, (state) => state.index)
	const activeIndex = hovered !== null && hovered < chart.days.length ? hovered : null

	return {
		view: chart.view,
		isEmpty: chart.isEmpty,
		activeIndex,
		headline: activeIndex === null ? chart.total : (chart.days[activeIndex] ?? chart.total),
		setActive: setRevenueHover,
		title: m.dashboard_chart_title(),
		chartLabel: m.dashboard_chart_label(),
		currentLegend: m.dashboard_chart_legend_current(),
		previousLegend: m.dashboard_chart_legend_previous(),
		emptyDescription: m.dashboard_chart_empty_description(),
		emptyAction: m.dashboard_empty_view_store(),
	}
}
