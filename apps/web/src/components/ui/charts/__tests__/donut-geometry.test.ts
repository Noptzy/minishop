import { buildDonutSlices, DONUT_RADIUS } from "@web/components/ui/charts/donut-geometry"
import { describe, expect, it } from "vitest"

const circumference = 2 * Math.PI * DONUT_RADIUS

describe("buildDonutSlices", () => {
	it("gives each slice its share of the ring", () => {
		const slices = buildDonutSlices([1, 3])

		expect(slices.map((slice) => slice.fraction)).toEqual([0.25, 0.75])
	})

	it("places each slice right after the previous one", () => {
		const slices = buildDonutSlices([1, 1, 2])

		expect(slices[0]?.dashOffset).toBeCloseTo(0, 5)
		expect(slices[1]?.dashOffset).toBeCloseTo(-circumference * 0.25, 1)
		expect(slices[2]?.dashOffset).toBeCloseTo(-circumference * 0.5, 1)
	})

	it("leaves a small gap between several slices but not around a single one", () => {
		const several = buildDonutSlices([1, 1])
		const single = buildDonutSlices([5])

		expect(Number(several[0]?.dashArray.split(" ")[0])).toBeLessThan(circumference / 2)
		expect(Number(single[0]?.dashArray.split(" ")[0])).toBeCloseTo(circumference, 1)
	})

	it("skips zero values but keeps the original index for colouring", () => {
		const slices = buildDonutSlices([0, 4, 0, 6])

		expect(slices.map((slice) => slice.index)).toEqual([1, 3])
	})

	it("returns nothing when there is no data", () => {
		expect(buildDonutSlices([])).toEqual([])
		expect(buildDonutSlices([0, 0])).toEqual([])
	})

	it("ignores negative and non finite values", () => {
		const slices = buildDonutSlices([-3, Number.NaN, 10])

		expect(slices).toHaveLength(1)
		expect(slices[0]?.fraction).toBe(1)
	})

	it("never produces NaN or negative dash lengths even for a tiny slice", () => {
		const slices = buildDonutSlices([1, 1_000_000_000])

		for (const slice of slices) {
			expect(slice.dashArray).not.toContain("NaN")
			expect(Number(slice.dashArray.split(" ")[0])).toBeGreaterThanOrEqual(0)
		}
	})
})
