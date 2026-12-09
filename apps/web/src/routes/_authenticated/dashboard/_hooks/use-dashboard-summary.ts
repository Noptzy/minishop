import { useSuspenseQuery } from "@tanstack/react-query"
import { dashboardSummaryQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { useDashboardRange } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-range"

export function useDashboardSummary() {
	const range = useDashboardRange()
	const summary = useSuspenseQuery(dashboardSummaryQueryOptions(range.range))

	return { dashboard: summary.data, days: range.days }
}
