import { m } from "@web/libs/paraglide"
import { RATING_STARS } from "@web/routes/_authenticated/dashboard/_constants"
import { toReviewRatings } from "@web/routes/_authenticated/dashboard/_hooks/to-review-ratings"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useReviewRatings() {
	const summary = useDashboardSummary()
	const ratings = toReviewRatings(summary.dashboard)

	return {
		...ratings,
		stars: RATING_STARS.map((star) => ({ id: star, isFilled: star <= ratings.filledStars })),
		title: m.dashboard_ratings_title(),
		chartLabel: m.dashboard_ratings_label(),
		emptyDescription: m.dashboard_ratings_empty(),
	}
}
