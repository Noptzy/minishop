import { alignOf, buildAreaView } from "@web/components/ui/charts/area-view"
import { describe, expect, it } from "vitest"

const input = (index: number, value: number, compareValue?: number) => ({
	id: `d${index}`,
	value,
	compareValue,
	label: `Hari ${index}`,
	valueLabel: `Rp ${value}`,
	axisLabel: `${index + 1} Des`,
})

const format = { formatTick: (value: number) => `T${value}`, labelEvery: 2 }

describe("buildAreaView", () => {
	it("draws a comparison line only when the period before is given", () => {
		const withCompare = buildAreaView([input(0, 10, 5), input(1, 20, 40)], format)
		const without = buildAreaView([input(0, 10), input(1, 20)], format)

		expect(withCompare.comparePath).toMatch(/^M0 /)
		expect(without.comparePath).toBe("")
	})

	it("scales the y axis to the higher of the two periods", () => {
		const top = (compare?: number) =>
			Number(
				buildAreaView([input(0, 10, compare), input(1, 20, 0)], format)
					.ticks.at(-1)
					?.label.slice(1),
			)

		expect(top(90)).toBeGreaterThanOrEqual(90)
		expect(top(undefined)).toBe(30)
	})

	it("labels every other day from the last one and marks every second label as minor", () => {
		const view = buildAreaView(
			[0, 1, 2, 3, 4].map((index) => input(index, index)),
			format,
		)

		expect(view.xLabels.map((label) => label.id)).toEqual(["d0", "d2", "d4"])
		expect(view.xLabels.map((label) => label.isMinor)).toEqual([false, true, false])
		expect(view.xLabels.map((label) => label.align)).toEqual(["start", "center", "end"])
	})

	it("treats a broken label step as one and survives an empty series", () => {
		expect(
			buildAreaView([input(0, 1), input(1, 2)], { ...format, labelEvery: 0 }).xLabels,
		).toHaveLength(2)
		expect(buildAreaView([], format).points).toEqual([])
	})
})

describe("alignOf", () => {
	it("keeps edge labels inside the chart", () => {
		expect(alignOf(0)).toBe("start")
		expect(alignOf(50)).toBe("center")
		expect(alignOf(100)).toBe("end")
	})
})
