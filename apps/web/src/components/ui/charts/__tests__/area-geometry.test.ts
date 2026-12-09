import { buildAreaGeometry, indexFromRatio } from "@web/components/ui/charts/area-geometry"
import { describe, expect, it } from "vitest"

const size = { width: 600, height: 200 }

describe("buildAreaGeometry", () => {
	it("places the first point at the left edge and the last at the right edge", () => {
		const geometry = buildAreaGeometry([10, 20, 30], size)

		expect(geometry.points[0]?.x).toBe(0)
		expect(geometry.points.at(-1)?.x).toBe(600)
	})

	it("puts the highest value under the ceiling and zero on the baseline", () => {
		const geometry = buildAreaGeometry([0, 60], size)

		expect(geometry.points[0]?.y).toBe(200)
		expect(geometry.points[1]?.y).toBe(0)
		expect(geometry.ceiling).toBe(60)
	})

	it("uses a nice ceiling above the data so the line never touches the top", () => {
		const geometry = buildAreaGeometry([12_340_000, 9_000_000], size)

		expect(geometry.ceiling).toBe(15_000_000)
		expect(geometry.points[0]?.y).toBeGreaterThan(0)
	})

	it("builds a smooth path that starts at the first point and closes the area on the baseline", () => {
		const geometry = buildAreaGeometry([1, 3, 2], size)

		expect(geometry.linePath.startsWith("M0 ")).toBe(true)
		expect(geometry.linePath.match(/C/g)).toHaveLength(2)
		expect(geometry.areaPath.endsWith("Z")).toBe(true)
		expect(geometry.areaPath).toContain("L600 200")
		expect(geometry.areaPath).toContain("L0 200")
	})

	it("returns four evenly spaced round ticks from zero to the ceiling", () => {
		const geometry = buildAreaGeometry([2_400_000, 100], size)

		expect(geometry.ticks.map((tick) => tick.value)).toEqual([0, 1_000_000, 2_000_000, 3_000_000])
		expect(geometry.ticks[0]?.y).toBe(200)
		expect(geometry.ticks.at(-1)?.y).toBe(0)
	})

	it("draws a flat line on the baseline when every value is zero", () => {
		const geometry = buildAreaGeometry([0, 0, 0, 0], size)

		expect(geometry.points.every((point) => point.y === 200)).toBe(true)
		expect(geometry.ceiling).toBe(3)
		expect(geometry.linePath).not.toContain("NaN")
	})

	it("draws a horizontal line across the chart for a single value", () => {
		const geometry = buildAreaGeometry([25], size)

		expect(geometry.points).toHaveLength(1)
		expect(geometry.linePath).toMatch(/^M0 [\d.]+ L600 [\d.]+$/)
		expect(geometry.areaPath.endsWith("Z")).toBe(true)
	})

	it("returns empty paths for no data without breaking the grid", () => {
		const geometry = buildAreaGeometry([], size)

		expect(geometry.points).toEqual([])
		expect(geometry.linePath).toBe("")
		expect(geometry.areaPath).toBe("")
		expect(geometry.ticks).toHaveLength(4)
	})

	it("treats NaN, Infinity and negative values as zero instead of poisoning the path", () => {
		const geometry = buildAreaGeometry([Number.NaN, 10, Number.NEGATIVE_INFINITY, -5], size)

		expect(geometry.linePath).not.toMatch(/NaN|Infinity/)
		expect(geometry.points.every((point) => Number.isFinite(point.y))).toBe(true)
	})

	it("never overshoots the data between points (monotone curve)", () => {
		const geometry = buildAreaGeometry([0, 0, 100, 100, 0, 0], size)
		const numbers = geometry.linePath.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
		const ys = numbers.filter((_, index) => index % 2 === 1)

		expect(Math.min(...ys)).toBeGreaterThanOrEqual(
			Math.min(...geometry.points.map((point) => point.y)) - 0.01,
		)
		expect(Math.max(...ys)).toBeLessThanOrEqual(200 + 0.01)
	})

	it("keeps a flat stretch perfectly flat", () => {
		const geometry = buildAreaGeometry([5, 5, 5, 5], size)
		const ys = new Set(geometry.points.map((point) => point.y))

		expect(ys.size).toBe(1)
		expect(geometry.linePath).not.toMatch(/NaN/)
	})

	it("handles thousands of points", () => {
		const values = Array.from({ length: 5000 }, (_, index) => index % 97)
		const geometry = buildAreaGeometry(values, size)

		expect(geometry.points).toHaveLength(5000)
		expect(geometry.linePath.match(/C/g)).toHaveLength(4999)
	})
})

describe("indexFromRatio", () => {
	it.each([
		[0, 30, 0],
		[1, 30, 29],
		[0.5, 3, 1],
		[0.26, 5, 1],
	])("maps %f over %i points to index %i", (ratio, count, expected) => {
		expect(indexFromRatio(ratio, count)).toBe(expected)
	})

	it("clamps pointers outside the chart", () => {
		expect(indexFromRatio(-0.4, 10)).toBe(0)
		expect(indexFromRatio(3, 10)).toBe(9)
	})

	it("is safe with zero, one point or a broken ratio", () => {
		expect(indexFromRatio(0.5, 0)).toBe(0)
		expect(indexFromRatio(0.5, 1)).toBe(0)
		expect(indexFromRatio(Number.NaN, 10)).toBe(0)
	})
})
