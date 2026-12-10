import { detailSearchSchema } from "@web/routes/_store/produk/_schema/detail-search"
import { describe, expect, it } from "vitest"

describe("detailSearchSchema", () => {
	it("defaults to the newest reviews on the first page with no star filter", () => {
		expect(detailSearchSchema.parse({})).toEqual({
			rating: undefined,
			reviewPage: 1,
			reviewSort: "newest",
		})
	})

	it.each(["newest", "highest", "lowest"])("keeps the sort %s from the URL", (sort) => {
		expect(detailSearchSchema.parse({ reviewSort: sort }).reviewSort).toBe(sort)
	})

	it.each(["oldest", "", 5, null, "HIGHEST"])(
		"falls back to newest for the unknown sort %j",
		(sort) => {
			expect(detailSearchSchema.parse({ reviewSort: sort }).reviewSort).toBe("newest")
		},
	)

	it.each([0, 6, -1, 2.5, "x"])("drops an invalid star filter (%j)", (rating) => {
		expect(detailSearchSchema.parse({ rating }).rating).toBeUndefined()
	})

	it.each([0, -3, "abc"])("falls back to page 1 for the invalid page %j", (page) => {
		expect(detailSearchSchema.parse({ reviewPage: page }).reviewPage).toBe(1)
	})
})
