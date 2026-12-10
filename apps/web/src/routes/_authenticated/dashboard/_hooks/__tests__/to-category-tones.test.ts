import { NEUTRAL_TONE } from "@web/components/ui/charts"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toCategoryTones } from "@web/routes/_authenticated/dashboard/_hooks/to-category-tones"
import { describe, expect, it } from "vitest"

describe("toCategoryTones", () => {
	it("gives each category the color of its place in the sales list", () => {
		const tones = toCategoryTones(dashboardFixture())

		expect(tones.toneOf("c1")).toBe(0)
		expect(tones.toneOf("c2")).toBe(1)
		expect(tones.toneOf("c3")).toBe(2)
		expect(tones.nameOf("c2")).toBe("Elektronik")
	})

	it("falls back to neutral and an empty name for a category that sold nothing", () => {
		const tones = toCategoryTones(dashboardFixture({ categories: [] }))

		expect(tones.toneOf("c1")).toBe(NEUTRAL_TONE)
		expect(tones.nameOf("c1")).toBe("")
	})
})
