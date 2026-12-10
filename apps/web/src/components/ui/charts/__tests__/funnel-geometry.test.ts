import { buildFunnelRows } from "@web/components/ui/charts/funnel-geometry"
import { describe, expect, it } from "vitest"

const stages = (...counts: number[]) => counts.map((count, index) => ({ id: `s${index}`, count }))

describe("buildFunnelRows", () => {
	it("sizes every stage against the first one", () => {
		const rows = buildFunnelRows(stages(10, 8, 4, 2))

		expect(rows.map((row) => row.widthPercent)).toEqual([100, 80, 40, 20])
	})

	it("reports the conversion from the stage before and none for the first", () => {
		const rows = buildFunnelRows(stages(10, 8, 4, 2))

		expect(rows.map((row) => row.conversionPercent)).toEqual([null, 80, 50, 50])
	})

	it("returns nothing for no stages", () => {
		expect(buildFunnelRows([])).toEqual([])
	})

	it("keeps every width at zero when the catalog is empty", () => {
		const rows = buildFunnelRows(stages(0, 0, 0, 0))

		expect(rows.every((row) => row.widthPercent === 0)).toBe(true)
		expect(rows.every((row) => row.conversionPercent === null)).toBe(true)
	})

	it("keeps a tiny but real stage visible instead of a zero-width sliver", () => {
		const [, small] = buildFunnelRows(stages(10_000, 1))

		expect(small?.widthPercent).toBeGreaterThanOrEqual(6)
	})

	it("never divides by a stage that had nobody in it", () => {
		const rows = buildFunnelRows(stages(10, 0, 0, 3))

		expect(rows[2]?.conversionPercent).toBeNull()
		expect(rows[3]?.conversionPercent).toBeNull()
		expect(rows[1]?.widthPercent).toBe(0)
	})

	it("rounds the conversion to a whole percent", () => {
		expect(buildFunnelRows(stages(3, 1))[1]?.conversionPercent).toBe(33)
	})

	it("does not clamp a stage that is bigger than the one before", () => {
		expect(buildFunnelRows(stages(4, 8))[1]).toMatchObject({
			widthPercent: 200,
			conversionPercent: 200,
		})
	})
})
