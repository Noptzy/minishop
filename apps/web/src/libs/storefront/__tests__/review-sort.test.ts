import { REVIEW_SORT, toReviewSortQuery } from "@web/libs/storefront/review-sort"
import { describe, expect, it } from "vitest"

describe("toReviewSortQuery", () => {
	it("maps each choice to the sort and order the API understands", () => {
		expect(toReviewSortQuery(REVIEW_SORT.newest)).toEqual({ sort: "createdAt", order: "desc" })
		expect(toReviewSortQuery(REVIEW_SORT.highest)).toEqual({ sort: "rating", order: "desc" })
		expect(toReviewSortQuery(REVIEW_SORT.lowest)).toEqual({ sort: "rating", order: "asc" })
	})
})
