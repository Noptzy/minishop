import {
	CLEARED_FILTERS,
	countActiveFilters,
	hasPriceFilter,
	matchPricePreset,
	PRICE_PRESETS,
	toApiFilters,
} from "@web/libs/storefront/catalog-filters"
import { describe, expect, it } from "vitest"

describe("countActiveFilters", () => {
	it("counts nothing when no filter is set", () => {
		expect(countActiveFilters(CLEARED_FILTERS)).toBe(0)
	})

	it("counts price as one filter even when both ends are set", () => {
		expect(countActiveFilters({ minPrice: 100, maxPrice: 200 })).toBe(1)
		expect(countActiveFilters({ maxPrice: 200 })).toBe(1)
	})

	it("counts a zero price as an active filter", () => {
		expect(countActiveFilters({ minPrice: 0 })).toBe(1)
		expect(hasPriceFilter({ minPrice: 0 })).toBe(true)
	})

	it("counts rating and stock separately", () => {
		expect(countActiveFilters({ minRating: 4, inStock: true, minPrice: 1 })).toBe(3)
	})
})

describe("matchPricePreset", () => {
	it("matches every preset by its own range", () => {
		for (const preset of PRICE_PRESETS) {
			const range = {
				min: "min" in preset ? preset.min : undefined,
				max: "max" in preset ? preset.max : undefined,
			}
			expect(matchPricePreset(range)?.id).toBe(preset.id)
		}
	})

	it("returns nothing for a custom range or an empty one", () => {
		expect(matchPricePreset({ min: 100_000, max: 250_001 })).toBeUndefined()
		expect(matchPricePreset({})).toBeUndefined()
	})
})

describe("toApiFilters", () => {
	it("passes every filter through", () => {
		expect(toApiFilters({ minPrice: 10, maxPrice: 20, minRating: 4, inStock: true })).toEqual({
			minPrice: 10,
			maxPrice: 20,
			minRating: 4,
			inStock: true,
		})
	})

	it("drops a maximum price that is below the minimum so the API never answers 422", () => {
		expect(toApiFilters({ minPrice: 500, maxPrice: 499 })).toMatchObject({
			minPrice: 500,
			maxPrice: undefined,
		})
	})

	it("keeps equal minimum and maximum prices", () => {
		expect(toApiFilters({ minPrice: 500, maxPrice: 500 })).toMatchObject({
			minPrice: 500,
			maxPrice: 500,
		})
	})

	it("leaves everything undefined for no filters", () => {
		expect(toApiFilters(CLEARED_FILTERS)).toEqual({
			minPrice: undefined,
			maxPrice: undefined,
			minRating: undefined,
			inStock: undefined,
		})
	})
})
