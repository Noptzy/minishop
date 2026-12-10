import { MAX_FILTER_PRICE } from "@web/libs/storefront"
import {
	EMPTY_PRICE_FILTER,
	priceFilterSchema,
	toPriceRange,
	toPriceValues,
} from "@web/routes/_store/produk/_schema/price-filter-schema"
import { describe, expect, it } from "vitest"

const failedPaths = (min: string, max: string): string[] => {
	const result = priceFilterSchema.safeParse({ min, max })
	return result.success
		? []
		: [...new Set(result.error.issues.map((issue) => issue.path.join(".")))]
}

describe("priceFilterSchema", () => {
	it("accepts empty fields, one end, both ends and equal ends", () => {
		expect(priceFilterSchema.safeParse(EMPTY_PRICE_FILTER).success).toBe(true)
		expect(priceFilterSchema.safeParse({ min: "1000", max: "" }).success).toBe(true)
		expect(priceFilterSchema.safeParse({ min: "", max: "5000" }).success).toBe(true)
		expect(priceFilterSchema.safeParse({ min: "1000", max: "5000" }).success).toBe(true)
		expect(priceFilterSchema.safeParse({ min: "5000", max: "5000" }).success).toBe(true)
	})

	it("accepts the cap and zero", () => {
		expect(priceFilterSchema.safeParse({ min: "0", max: String(MAX_FILTER_PRICE) }).success).toBe(
			true,
		)
	})

	it("blames the maximum when it is below the minimum", () => {
		expect(failedPaths("5000", "4999")).toEqual(["max"])
	})

	it("rejects amounts above the cap, letters and negative signs", () => {
		expect(failedPaths(String(MAX_FILTER_PRICE + 1), "")).toEqual(["min"])
		expect(failedPaths("", "abc")).toEqual(["max"])
		expect(failedPaths("-5", "")).toEqual(["min"])
		expect(failedPaths("1.5", "")).toEqual(["min"])
	})
})

describe("price value conversion", () => {
	it("round-trips a range through form strings", () => {
		expect(toPriceRange(toPriceValues({ min: 100, max: 200 }))).toEqual({ min: 100, max: 200 })
	})

	it("keeps zero distinct from empty", () => {
		expect(toPriceValues({ min: 0 })).toEqual({ min: "0", max: "" })
		expect(toPriceRange({ min: "0", max: "" })).toEqual({ min: 0, max: undefined })
	})

	it("turns an empty form into an empty range", () => {
		expect(toPriceRange(EMPTY_PRICE_FILTER)).toEqual({ min: undefined, max: undefined })
	})
})
