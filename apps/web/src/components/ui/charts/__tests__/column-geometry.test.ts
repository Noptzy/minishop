import { buildColumns } from "@web/components/ui/charts/column-geometry"
import { describe, expect, it } from "vitest"

const items = (...values: number[]) => values.map((value, index) => ({ id: String(index), value }))

describe("buildColumns", () => {
	it("makes the tallest column fill the height and scales the rest", () => {
		const columns = buildColumns(items(10, 5, 0))

		expect(columns.map((column) => column.heightPercent)).toEqual([100, 50, 0])
	})

	it("marks exactly one tallest column, the first when there is a tie", () => {
		const columns = buildColumns(items(4, 9, 9))

		expect(columns.map((column) => column.isTallest)).toEqual([false, true, false])
	})

	it("highlights nothing and draws nothing when every value is zero", () => {
		const columns = buildColumns(items(0, 0, 0))

		expect(columns.every((column) => column.heightPercent === 0 && !column.isTallest)).toBe(true)
	})

	it("keeps a small real value visible next to a huge one", () => {
		expect(buildColumns(items(10_000, 1))[1]?.heightPercent).toBeGreaterThanOrEqual(4)
	})

	it("returns nothing for no items", () => {
		expect(buildColumns([])).toEqual([])
	})
})
