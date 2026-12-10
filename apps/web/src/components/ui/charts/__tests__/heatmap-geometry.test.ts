import {
	HEAT_LEVELS,
	heatLevel,
	maxOrders,
	peakCell,
} from "@web/components/ui/charts/heatmap-geometry"
import { describe, expect, it } from "vitest"

describe("heatLevel", () => {
	it("keeps empty cells on the quiet level", () => {
		expect(heatLevel(0, 10)).toBe(0)
	})

	it("never lights a cell when nothing was ordered at all", () => {
		expect(heatLevel(0, 0)).toBe(0)
		expect(heatLevel(5, 0)).toBe(0)
	})

	it("treats negative values as empty", () => {
		expect(heatLevel(-3, 10)).toBe(0)
	})

	it("gives any real order at least the first level, even next to a huge maximum", () => {
		expect(heatLevel(1, 10_000)).toBe(1)
	})

	it("gives the busiest cell the top level", () => {
		expect(heatLevel(40, 40)).toBe(HEAT_LEVELS - 1)
	})

	it("spreads the values in between across the levels in order", () => {
		const levels = [1, 25, 50, 75, 100].map((value) => heatLevel(value, 100))

		expect(levels).toEqual([...levels].sort((a, b) => a - b))
		expect(new Set(levels).size).toBeGreaterThan(2)
	})

	it("never goes above the top level", () => {
		expect(heatLevel(500, 100)).toBe(HEAT_LEVELS - 1)
	})
})

describe("maxOrders and peakCell", () => {
	const cells = [
		{ weekday: 1, slot: 0, orders: 2 },
		{ weekday: 3, slot: 4, orders: 9 },
		{ weekday: 5, slot: 2, orders: 9 },
	]

	it("finds the highest count", () => {
		expect(maxOrders(cells)).toBe(9)
		expect(maxOrders([])).toBe(0)
	})

	it("picks the first of equally busy cells as the peak", () => {
		expect(peakCell(cells)).toEqual({ weekday: 3, slot: 4, orders: 9 })
	})

	it("has no peak when nothing was ordered", () => {
		expect(peakCell([{ weekday: 1, slot: 0, orders: 0 }])).toBeNull()
		expect(peakCell([])).toBeNull()
	})
})
