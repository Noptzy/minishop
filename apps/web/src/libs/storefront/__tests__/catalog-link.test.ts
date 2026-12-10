import { toCatalogLink } from "@web/libs/storefront/catalog-link"
import { describe, expect, it } from "vitest"

describe("toCatalogLink", () => {
	it("opens the first page of everything, newest first, by default", () => {
		expect(toCatalogLink()).toEqual({ page: 1, q: "", category: "all", sort: "createdAt:desc" })
	})

	it("lets a category or a search term override the defaults", () => {
		expect(toCatalogLink({ category: "fashion" }).category).toBe("fashion")
		expect(toCatalogLink({ q: "kaos" }).q).toBe("kaos")
	})

	it("keeps a term with spaces and symbols as it is", () => {
		expect(toCatalogLink({ q: "kaos & jaket 100%" }).q).toBe("kaos & jaket 100%")
	})
})
