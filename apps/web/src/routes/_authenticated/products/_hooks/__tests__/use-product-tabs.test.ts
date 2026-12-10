import { PRODUCT_TAB } from "@web/routes/_authenticated/products/_constants"
import { toProductTab } from "@web/routes/_authenticated/products/_hooks/use-product-tabs"
import { describe, expect, it } from "vitest"

describe("toProductTab", () => {
	it("keeps a known tab and falls back to the summary for anything else", () => {
		expect(toProductTab(PRODUCT_TAB.reviews)).toBe(PRODUCT_TAB.reviews)
		expect(toProductTab(PRODUCT_TAB.history)).toBe(PRODUCT_TAB.history)
		expect(toProductTab("settings")).toBe(PRODUCT_TAB.summary)
		expect(toProductTab(3)).toBe(PRODUCT_TAB.summary)
		expect(toProductTab("")).toBe(PRODUCT_TAB.summary)
	})
})
