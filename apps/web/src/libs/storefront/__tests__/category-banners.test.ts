import { bannerFor, CATEGORY_BANNERS } from "@web/libs/storefront/category-banners"
import { describe, expect, it } from "vitest"

describe("bannerFor", () => {
	it("returns the first banner of a known category by default", () => {
		expect(bannerFor("fashion")).toBe("/store/banners/fashion-1.webp")
	})

	it("returns the second banner when asked for it", () => {
		expect(bannerFor("olahraga", 1)).toBe("/store/banners/olahraga-2.webp")
	})

	it("returns nothing for a category without banners or an index past the end", () => {
		expect(bannerFor("tanpa-banner")).toBeUndefined()
		expect(bannerFor("fashion", 9)).toBeUndefined()
		expect(bannerFor("fashion", -1)).toBeUndefined()
		expect(bannerFor("")).toBeUndefined()
	})

	it("does not mistake an inherited object key for a category", () => {
		expect(bannerFor("constructor")).toBeUndefined()
		expect(bannerFor("toString")).toBeUndefined()
	})
})

describe("CATEGORY_BANNERS", () => {
	it("points every banner at a webp file in the store banners folder, two per category", () => {
		for (const [slug, banners] of Object.entries(CATEGORY_BANNERS)) {
			expect(banners).toHaveLength(2)
			for (const banner of banners) {
				expect(banner).toBe(`/store/banners/${banner.split("/").pop()}`)
				expect(banner.startsWith(`/store/banners/${slug}-`)).toBe(true)
				expect(banner.endsWith(".webp")).toBe(true)
			}
		}
	})
})
