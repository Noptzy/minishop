import { buildColumns, type TColumnView } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatRating } from "@web/utils"

export type TReviewRatings = {
	columns: TColumnView[]
	averageLabel: string | null
	totalLabel: string
	isEmpty: boolean
}

export function toReviewRatings(dashboard: TDashboard): TReviewRatings {
	const { ratings } = dashboard
	const ascending = [...ratings.distribution].sort((a, b) => a.stars - b.stars)
	const columns = buildColumns(
		ascending.map((item) => ({ id: String(item.stars), value: item.count })),
	)

	return {
		isEmpty: ratings.total === 0,
		averageLabel:
			ratings.average === null
				? null
				: m.dashboard_ratings_average({ average: formatRating(ratings.average) }),
		totalLabel: m.dashboard_ratings_description({ count: formatNumber(ratings.total) }),
		columns: columns.map((column) => ({
			id: column.id,
			label: column.id,
			valueLabel: formatNumber(column.value),
			heightPercent: column.heightPercent,
			isTallest: column.isTallest,
			description: m.dashboard_ratings_column({
				stars: column.id,
				count: formatNumber(column.value),
			}),
		})),
	}
}
