import { toStats } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useStatCards() {
	const summary = useDashboardSummary()
	return { stats: toStats(summary.dashboard, summary.days) }
}
