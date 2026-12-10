import { REVIEW_SORT } from "@web/libs/storefront"
import { toReviewSort } from "@web/routes/_authenticated/products/_hooks/use-product-reviews"
import { describe, expect, it } from "vitest"

describe("toReviewSort", () => {
	it("keeps a known order and falls back to newest", () => {
		expect(toReviewSort(REVIEW_SORT.highest)).toBe(REVIEW_SORT.highest)
		expect(toReviewSort(REVIEW_SORT.lowest)).toBe(REVIEW_SORT.lowest)
		expect(toReviewSort("rating:desc")).toBe(REVIEW_SORT.newest)
		expect(toReviewSort("")).toBe(REVIEW_SORT.newest)
	})
})
