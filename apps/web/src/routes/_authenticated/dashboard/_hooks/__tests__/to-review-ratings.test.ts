import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toReviewRatings } from "@web/routes/_authenticated/dashboard/_hooks/to-review-ratings"
import { describe, expect, it } from "vitest"

const ratings = (counts: Record<number, number>, average: number | null) => ({
	total: Object.values(counts).reduce((sum, count) => sum + count, 0),
	average,
	distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: counts[stars] ?? 0 })),
})

describe("toReviewRatings", () => {
	it("is empty with no average and a quiet description when nobody reviewed", () => {
		const view = toReviewRatings(dashboardFixture())

		expect(view.isEmpty).toBe(true)
		expect(view.averageLabel).toBeNull()
		expect(view.totalLabel).toBe(m.dashboard_ratings_description({ count: "0" }))
	})

	it("lists the columns from one star up to five", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 5: 6, 4: 3, 1: 1 }, 4.5) }))

		expect(view.columns.map((column) => column.label)).toEqual(["1", "2", "3", "4", "5"])
		expect(view.columns.map((column) => column.valueLabel)).toEqual(["1", "0", "0", "3", "6"])
	})

	it("highlights the most common rating only", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 5: 6, 4: 3, 1: 1 }, 4.5) }))

		expect(view.columns.map((column) => column.isTallest)).toEqual([
			false,
			false,
			false,
			false,
			true,
		])
	})

	it("formats the average with a decimal comma", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 4: 1 }, 4) }))

		expect(view.averageLabel).toBe(m.dashboard_ratings_average({ average: "4,0" }))
	})

	it("describes each column for screen readers", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 5: 1200 }, 5) }))

		expect(view.columns[4]?.description).toBe(
			m.dashboard_ratings_column({ stars: "5", count: "1.200" }),
		)
	})

	it("does not mutate the response it was given", () => {
		const dashboard = dashboardFixture({ ratings: ratings({ 5: 2 }, 5) })
		const before = dashboard.ratings.distribution.map((item) => item.stars)

		toReviewRatings(dashboard)

		expect(dashboard.ratings.distribution.map((item) => item.stars)).toEqual(before)
	})
})
