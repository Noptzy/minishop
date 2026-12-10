import {
	CATALOG_SORT,
	catalogSearchSchema,
	MAX_FILTER_PRICE,
	toApiSort,
} from "@web/libs/storefront/catalog-search"
import { describe, expect, it } from "vitest"

describe("catalogSearchSchema filters", () => {
	it("leaves every filter undefined by default", () => {
		const search = catalogSearchSchema.parse({})
		expect(search.minPrice).toBeUndefined()
		expect(search.maxPrice).toBeUndefined()
		expect(search.minRating).toBeUndefined()
		expect(search.inStock).toBeUndefined()
	})

	it("accepts valid filters", () => {
		expect(
			catalogSearchSchema.parse({
				minPrice: 0,
				maxPrice: MAX_FILTER_PRICE,
				minRating: 5,
				inStock: true,
			}),
		).toMatchObject({ minPrice: 0, maxPrice: MAX_FILTER_PRICE, minRating: 5, inStock: true })
	})

	it("falls back to undefined for hostile or malformed values instead of throwing", () => {
		const search = catalogSearchSchema.parse({
			minPrice: -1,
			maxPrice: MAX_FILTER_PRICE + 1,
			minRating: 9,
			inStock: "ya",
		})
		expect(search.minPrice).toBeUndefined()
		expect(search.maxPrice).toBeUndefined()
		expect(search.minRating).toBeUndefined()
		expect(search.inStock).toBeUndefined()
	})

	it("rejects fractions, text and a false stock flag", () => {
		const search = catalogSearchSchema.parse({
			minPrice: 1.5,
			maxPrice: "mahal",
			minRating: 0,
			inStock: false,
		})
		expect(search.minPrice).toBeUndefined()
		expect(search.maxPrice).toBeUndefined()
		expect(search.minRating).toBeUndefined()
		expect(search.inStock).toBeUndefined()
	})
})

describe("toApiSort", () => {
	it("splits the field and the direction", () => {
		expect(toApiSort(CATALOG_SORT.priceLow)).toEqual({ sort: "price", order: "asc" })
		expect(toApiSort(CATALOG_SORT.bestSelling)).toEqual({ sort: "sold", order: "desc" })
	})
})

describe("catalogSearchSchema q", () => {
	it("keeps a normal word and trims the spaces around it", () => {
		expect(catalogSearchSchema.parse({ q: "  kaos polos " }).q).toBe("kaos polos")
	})

	it.each(["a", " a ", " ", "", "\n"])(
		"drops %j because the server needs at least two letters and would answer with an error page",
		(q) => {
			expect(catalogSearchSchema.parse({ q }).q).toBe("")
		},
	)

	it("keeps exactly two letters", () => {
		expect(catalogSearchSchema.parse({ q: "ka" }).q).toBe("ka")
	})

	it("falls back to nothing for a missing, huge or wrongly typed value", () => {
		expect(catalogSearchSchema.parse({}).q).toBe("")
		expect(catalogSearchSchema.parse({ q: "x".repeat(101) }).q).toBe("")
		expect(catalogSearchSchema.parse({ q: 5 }).q).toBe("")
		expect(catalogSearchSchema.parse({ q: ["a", "b"] }).q).toBe("")
	})
})
