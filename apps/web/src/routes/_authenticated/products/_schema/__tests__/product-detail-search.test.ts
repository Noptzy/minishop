import { REVIEW_SORT } from "@web/libs/storefront"
import { PRODUCT_TAB } from "@web/routes/_authenticated/products/_constants"
import { productDetailSearchSchema } from "@web/routes/_authenticated/products/_schema"
import { describe, expect, it } from "vitest"

describe("productDetailSearchSchema", () => {
	it("opens the summary for the last 30 days with the newest reviews first", () => {
		expect(productDetailSearchSchema.parse({})).toEqual({
			tab: PRODUCT_TAB.summary,
			range: "30d",
			rating: undefined,
			sort: REVIEW_SORT.newest,
		})
	})

	it("keeps valid choices from the address bar", () => {
		expect(
			productDetailSearchSchema.parse({ tab: "reviews", range: "7d", rating: 2, sort: "lowest" }),
		).toEqual({ tab: "reviews", range: "7d", rating: 2, sort: "lowest" })
	})

	it("repairs a hand-edited address instead of failing", () => {
		const parsed = productDetailSearchSchema.parse({
			tab: "admin",
			range: "365d",
			rating: 9,
			sort: "random",
		})

		expect(parsed).toEqual({ tab: "summary", range: "30d", rating: undefined, sort: "newest" })
		expect(productDetailSearchSchema.parse({ rating: 4.5 }).rating).toBeUndefined()
		expect(productDetailSearchSchema.parse({ rating: "5" }).rating).toBeUndefined()
		expect(productDetailSearchSchema.parse({ rating: 0 }).rating).toBeUndefined()
	})
})
