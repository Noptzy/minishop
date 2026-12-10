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
	it("is empty with zero stars when nobody reviewed", () => {
		const view = toReviewRatings(dashboardFixture())

		expect(view.isEmpty).toBe(true)
		expect(view.filledStars).toBe(0)
		expect(view.positiveLabel).toBe(m.dashboard_ratings_positive({ percent: 0 }))
		expect(view.rows.every((row) => row.widthPercent === 0)).toBe(true)
	})

	it("lists the rows from five stars down to one with count and share", () => {
		const view = toReviewRatings(
			dashboardFixture({ ratings: ratings({ 5: 32, 4: 28, 3: 13, 2: 6, 1: 2 }, 4.01) }),
		)

		expect(view.rows.map((row) => row.stars)).toEqual(["5", "4", "3", "2", "1"])
		expect(view.rows.map((row) => row.countLabel)).toEqual([
			"32 · 40%",
			"28 · 35%",
			"13 · 16%",
			"6 · 7%",
			"2 · 2%",
		])
		expect(view.rows[0]?.widthPercent).toBe(100)
		expect(view.totalLabel).toBe("dari 81 ulasan")
	})

	it("says how many buyers gave four or five stars", () => {
		const view = toReviewRatings(
			dashboardFixture({ ratings: ratings({ 5: 32, 4: 28, 3: 13, 2: 6, 1: 2 }, 4.01) }),
		)

		expect(view.positiveLabel).toBe("74% pembeli memberi bintang 4 atau 5.")
	})

	it("formats the average with a decimal comma and rounds the stars", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 4: 1, 5: 1 }, 4.5) }))

		expect(view.averageLabel).toBe("4,5")
		expect(view.filledStars).toBe(5)
		expect(view.starsLabel).toBe("4,5 dari 5 bintang")
	})

	it("gives each row a tooltip with its stars and review count", () => {
		const view = toReviewRatings(dashboardFixture({ ratings: ratings({ 5: 1200 }, 5) }))

		expect(view.rows[0]?.tip).toEqual({
			title: m.dashboard_ratings_tip_title({ stars: "5" }),
			value: m.dashboard_ratings_tip_value({ count: "1.200" }),
		})
		expect(view.rows[4]?.tip.value).toBe(m.dashboard_ratings_tip_value({ count: "0" }))
	})

	it("ignores a missing star row and a negative count from a broken response", () => {
		const view = toReviewRatings(
			dashboardFixture({
				ratings: {
					total: 3,
					average: 5,
					distribution: [
						{ stars: 5, count: 3 },
						{ stars: 2, count: -4 },
					],
				},
			}),
		)

		expect(view.rows.map((row) => row.countLabel)).toEqual([
			"3 · 100%",
			"0 · 0%",
			"0 · 0%",
			"0 · 0%",
			"0 · 0%",
		])
	})

	it("does not mutate the response it was given", () => {
		const dashboard = dashboardFixture({ ratings: ratings({ 5: 2 }, 5) })
		const before = dashboard.ratings.distribution.map((item) => item.stars)

		toReviewRatings(dashboard)

		expect(dashboard.ratings.distribution.map((item) => item.stars)).toEqual(before)
	})
})
