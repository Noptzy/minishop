import {
	productFixture,
	reviewFixture,
} from "@web/routes/_authenticated/products/_hooks/__tests__/product-fixtures"
import {
	toReviewRow,
	toReviewSummary,
} from "@web/routes/_authenticated/products/_hooks/to-product-reviews"
import { describe, expect, it } from "vitest"

describe("toReviewSummary", () => {
	it("lists five to one stars, scaled against the busiest level", () => {
		const summary = toReviewSummary(productFixture(), undefined)

		expect(summary.bars.map((bar) => bar.stars)).toEqual([5, 4, 3, 2, 1])
		expect(summary.bars.map((bar) => bar.widthPercent)).toEqual([100, 38, 0, 13, 0])
		expect(summary.averageLabel).toBe("4,6")
		expect(summary.filledStars).toBe(5)
		expect(summary.isEmpty).toBe(false)
	})

	it("marks only the chosen star level as active", () => {
		const summary = toReviewSummary(productFixture(), 4)

		expect(summary.bars.filter((bar) => bar.isActive).map((bar) => bar.stars)).toEqual([4])
		expect(summary.bars[1]?.actionLabel).toBe("Tampilkan ulasan bintang 4 (3 ulasan)")
	})

	it("stays calm with no reviews, no breakdown and broken counts", () => {
		const empty = toReviewSummary(
			productFixture({ ratingAverage: null, ratingCount: 0, ratingBreakdown: undefined }),
			undefined,
		)
		const broken = toReviewSummary(
			productFixture({ ratingBreakdown: [{ stars: 5, count: -4 }] }),
			undefined,
		)

		expect(empty.isEmpty).toBe(true)
		expect(empty.bars.every((bar) => bar.widthPercent === 0)).toBe(true)
		expect(empty.filledStars).toBe(0)
		expect(broken.bars[0]?.countLabel).toBe("0")
	})
})

describe("toReviewRow", () => {
	it("shows the buyer, their stars, the date and the comment", () => {
		const row = toReviewRow(reviewFixture())

		expect(row.author).toBe("Siti Rahmawati")
		expect(row.initials).toBe("SR")
		expect(row.ratingLabel).toBe("5 dari 5 bintang")
		expect(row.comment).toBe("Bahannya adem, jahitannya rapi.")
		expect(row.hasComment).toBe(true)
		expect(row.dateLabel).toBe("8 Des 2026")
	})

	it("explains a review that only has stars", () => {
		const blank = toReviewRow(reviewFixture({ comment: "   " }))
		const missing = toReviewRow(reviewFixture({ comment: null, createdAt: null }))

		expect(blank.hasComment).toBe(false)
		expect(blank.comment).toBe("Pembeli hanya memberi bintang tanpa komentar.")
		expect(missing.hasComment).toBe(false)
		expect(missing.dateLabel).toBe("")
	})
})
