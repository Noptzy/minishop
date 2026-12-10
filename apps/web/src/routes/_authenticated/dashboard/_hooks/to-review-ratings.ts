import { fractionOf, type TChartTip } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { RATING_STARS } from "@web/routes/_authenticated/dashboard/_constants"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatRating } from "@web/utils"

const PERCENT = 100
const POSITIVE_FROM = 4

export type TRatingRow = {
	id: string
	stars: string
	countLabel: string
	widthPercent: number
	tip: TChartTip
}

export type TReviewRatings = {
	rows: TRatingRow[]
	averageLabel: string
	filledStars: number
	starsLabel: string
	totalLabel: string
	positiveLabel: string
	isEmpty: boolean
}

function percentOf(value: number, total: number): number {
	return total > 0 ? Math.round((value / total) * PERCENT) : 0
}

export function toReviewRatings(dashboard: TDashboard): TReviewRatings {
	const { ratings } = dashboard
	const countOf = (stars: number) =>
		Math.max(0, ratings.distribution.find((item) => item.stars === stars)?.count ?? 0)
	const descending = [...RATING_STARS].reverse()
	const max = Math.max(0, ...descending.map(countOf))
	const positive = descending
		.filter((stars) => stars >= POSITIVE_FROM)
		.reduce((sum, stars) => sum + countOf(stars), 0)
	const average = ratings.average ?? 0

	return {
		isEmpty: ratings.total === 0,
		averageLabel: formatRating(average),
		filledStars: Math.min(RATING_STARS.length, Math.max(0, Math.round(average))),
		starsLabel: m.dashboard_ratings_stars_label({ average: formatRating(average) }),
		totalLabel: m.dashboard_ratings_from({ count: formatNumber(ratings.total) }),
		positiveLabel: m.dashboard_ratings_positive({ percent: percentOf(positive, ratings.total) }),
		rows: descending.map((stars) => {
			const count = countOf(stars)
			return {
				id: String(stars),
				stars: String(stars),
				countLabel: m.dashboard_ratings_row({
					count: formatNumber(count),
					percent: percentOf(count, ratings.total),
				}),
				widthPercent: fractionOf(count, max) * PERCENT,
				tip: {
					title: m.dashboard_ratings_tip_title({ stars: String(stars) }),
					value: m.dashboard_ratings_tip_value({ count: formatNumber(count) }),
				},
			}
		}),
	}
}
