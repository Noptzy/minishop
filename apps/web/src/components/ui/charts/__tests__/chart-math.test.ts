import {
	fractionOf,
	niceScale,
	percentChange,
	toPercentages,
} from "@web/components/ui/charts/chart-math"
import { describe, expect, it } from "vitest"

describe("niceScale", () => {
	it.each([
		[2_400_000, 3, 1_000_000, 3_000_000],
		[12_340_000, 3, 5_000_000, 15_000_000],
		[85_000, 3, 50_000, 150_000],
		[40, 3, 15, 45],
		[4_050_000, 3, 1_500_000, 4_500_000],
		[9, 3, 5, 15],
		[7.5, 3, 2.5, 7.5],
		[100, 4, 25, 100],
	])("scales max %f with %i steps to step %f and ceiling %f", (max, steps, step, ceiling) => {
		const scale = niceScale(max, steps)

		expect(scale.step).toBeCloseTo(step, 10)
		expect(scale.ceiling).toBeCloseTo(ceiling, 10)
	})

	it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])(
		"falls back to a unit scale for %f",
		(value) => {
			expect(niceScale(value, 3)).toEqual({ step: 1, ceiling: 3 })
		},
	)

	it("always covers the data and uses a round step", () => {
		for (const value of [1, 2, 3.3, 99, 101, 999_999, 1_000_001, 0.04]) {
			const scale = niceScale(value, 3)

			expect(scale.ceiling).toBeGreaterThanOrEqual(value)
			expect(scale.ceiling / scale.step).toBeCloseTo(3, 10)
			expect(String(scale.step / 10 ** Math.floor(Math.log10(scale.step)))).toMatch(
				/^(1|1\.5|2|2\.5|5)$/,
			)
		}
	})
})

describe("toPercentages", () => {
	it("always adds up to exactly 100", () => {
		expect(toPercentages([1, 1, 1]).reduce((a, b) => a + b, 0)).toBe(100)
		expect(toPercentages([333, 333, 334]).reduce((a, b) => a + b, 0)).toBe(100)
		expect(toPercentages([1, 2, 3, 4, 5, 6, 7]).reduce((a, b) => a + b, 0)).toBe(100)
	})

	it("gives the larger remainder the extra point and keeps order stable on ties", () => {
		expect(toPercentages([1, 1, 1])).toEqual([34, 33, 33])
		expect(toPercentages([50, 50])).toEqual([50, 50])
	})

	it("returns zeros when there is nothing to share", () => {
		expect(toPercentages([])).toEqual([])
		expect(toPercentages([0, 0, 0])).toEqual([0, 0, 0])
	})

	it("ignores negatives and non finite numbers", () => {
		expect(toPercentages([-5, Number.NaN, 10])).toEqual([0, 0, 100])
	})

	it("keeps a tiny share visible as at least zero but never negative", () => {
		const result = toPercentages([1, 1_000_000])
		expect(result.every((value) => value >= 0)).toBe(true)
		expect(result[1]).toBeGreaterThanOrEqual(99)
	})
})

describe("percentChange", () => {
	it("computes growth and decline with one decimal", () => {
		expect(percentChange(150, 100)).toBe(50)
		expect(percentChange(50, 100)).toBe(-50)
		expect(percentChange(112_345, 100_000)).toBe(12.3)
	})

	it("returns 0 when nothing changed", () => {
		expect(percentChange(100, 100)).toBe(0)
		expect(percentChange(0, 0)).toBe(0)
	})

	it("returns null when there is no previous value to compare with", () => {
		expect(percentChange(5, 0)).toBeNull()
	})

	it("handles a drop to zero", () => {
		expect(percentChange(0, 100)).toBe(-100)
	})
})

describe("fractionOf", () => {
	it("returns the share of the maximum clamped between 0 and 1", () => {
		expect(fractionOf(50, 100)).toBe(0.5)
		expect(fractionOf(200, 100)).toBe(1)
	})

	it.each([
		[0, 100],
		[-5, 100],
		[5, 0],
		[5, -1],
		[Number.NaN, 100],
		[5, Number.NaN],
	])("returns 0 for value %f and max %f", (value, max) => {
		expect(fractionOf(value, max)).toBe(0)
	})
})
