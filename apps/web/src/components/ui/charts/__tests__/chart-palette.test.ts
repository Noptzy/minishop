import {
	categoryBand,
	categoryFill,
	categoryStroke,
	categoryTint,
	NEUTRAL_TONE,
} from "@web/components/ui/charts/chart-palette"
import { describe, expect, it } from "vitest"

describe("category palette", () => {
	it("starts with the brand blue, then pink, teal and yellow", () => {
		expect([0, 1, 2, 3].map(categoryFill)).toEqual([
			"bg-chart-6",
			"bg-chart-3",
			"bg-chart-1",
			"bg-chart-8",
		])
		expect(categoryStroke(1)).toBe("stroke-chart-3")
		expect(categoryTint(2)).toBe("bg-chart-1/22")
		expect(categoryBand(3)).toBe("fill-chart-8/35")
	})

	it("wraps around after the eighth category", () => {
		expect(categoryFill(8)).toBe(categoryFill(0))
		expect(categoryBand(17)).toBe(categoryBand(1))
	})

	it("falls back to neutral for other products and broken indexes", () => {
		for (const index of [NEUTRAL_TONE, -7, 1.5, Number.NaN]) {
			expect(categoryFill(index)).toBe("bg-chart-neutral")
			expect(categoryStroke(index)).toBe("stroke-chart-neutral")
			expect(categoryTint(index)).toBe("bg-chart-neutral/30")
			expect(categoryBand(index)).toBe("fill-chart-neutral/45")
		}
	})
})
