import { m } from "@web/libs/paraglide"
import { toReviewRatings } from "@web/routes/_authenticated/dashboard/_hooks/to-review-ratings"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useReviewRatings() {
	const summary = useDashboardSummary()

	return {
		...toReviewRatings(summary.dashboard),
		chartLabel: m.dashboard_ratings_label(),
		emptyLabel: m.dashboard_ratings_empty(),
	}
}
