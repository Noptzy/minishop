import { m } from "@web/libs/paraglide"
import { toOrderCalendar } from "@web/routes/_authenticated/dashboard/_hooks/to-order-calendar"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useOrderCalendar() {
	const summary = useDashboardSummary()

	return {
		...toOrderCalendar(summary.dashboard),
		title: m.dashboard_calendar_title(),
		chartLabel: m.dashboard_calendar_label(),
		lessLabel: m.dashboard_heatmap_less(),
		moreLabel: m.dashboard_heatmap_more(),
		emptyDescription: m.dashboard_calendar_empty(),
	}
}
