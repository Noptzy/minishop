import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import {
	slotLabel,
	toOrderHeatmap,
} from "@web/routes/_authenticated/dashboard/_hooks/to-order-heatmap"
import { describe, expect, it } from "vitest"

function withOrders(orders: Record<string, number>) {
	const base = dashboardFixture()
	return dashboardFixture({
		heatmap: base.heatmap.map((cell) => ({
			...cell,
			orders: orders[`${cell.weekday}-${cell.slot}`] ?? 0,
		})),
	})
}

describe("slotLabel", () => {
	it("labels four-hour blocks around the clock", () => {
		expect([0, 1, 5].map(slotLabel)).toEqual(["00.00–04.00", "04.00–08.00", "20.00–24.00"])
	})
})

describe("toOrderHeatmap", () => {
	it("builds seven weekday rows of six slots, Monday first", () => {
		const view = toOrderHeatmap(withOrders({}))

		expect(view.rows).toHaveLength(7)
		expect(view.rows.every((row) => row.cells.length === 6)).toBe(true)
		expect(view.rows[0]?.label).toBe("Sen")
		expect(view.rows[6]?.label).toBe("Min")
		expect(view.columns.map((column) => column.label)).toEqual(["00", "04", "08", "12", "16", "20"])
	})

	it("says it is empty, with no peak, when nothing was ordered", () => {
		const view = toOrderHeatmap(withOrders({}))

		expect(view.isEmpty).toBe(true)
		expect(view.peakLabel).toBeNull()
		expect(view.rows.flatMap((row) => row.cells).every((cell) => cell.level === 0)).toBe(true)
	})

	it("lights the busiest cell at the top level and names the peak in plain words", () => {
		const view = toOrderHeatmap(withOrders({ "3-2": 12, "1-0": 3 }))
		const busiest = view.rows[2]?.cells[2]

		expect(view.isEmpty).toBe(false)
		expect(busiest?.level).toBe(4)
		expect(view.peakLabel).toBe(
			m.dashboard_heatmap_peak({ day: "Rabu", slot: "08.00–12.00", count: "12" }),
		)
	})

	it("describes every cell for screen readers, including the empty ones", () => {
		const view = toOrderHeatmap(withOrders({ "1-0": 1 }))

		expect(view.rows[0]?.cells[0]?.label).toBe(
			m.dashboard_heatmap_cell({ day: "Senin", slot: "00.00–04.00", count: "1" }),
		)
		expect(view.rows[0]?.cells[1]?.label).toContain("0 pesanan")
	})

	it("gives every cell a tooltip with its day, hours and count, empty ones included", () => {
		const view = toOrderHeatmap(withOrders({ "1-0": 1, "3-2": 1_500 }))

		expect(view.rows[2]?.cells[2]?.tip).toEqual({
			title: m.dashboard_heatmap_tip_title({ day: "Rabu", slot: "08.00–12.00" }),
			value: m.dashboard_orders_count({ count: "1.500" }),
		})
		expect(view.rows[0]?.cells[1]?.tip?.value).toBe(m.dashboard_orders_count({ count: "0" }))
		expect(view.rows.flatMap((row) => row.cells).every((cell) => cell.tip !== undefined)).toBe(true)
	})

	it("survives a response with missing cells by treating them as empty", () => {
		const view = toOrderHeatmap(dashboardFixture({ heatmap: [{ weekday: 2, slot: 1, orders: 4 }] }))

		expect(view.rows[1]?.cells[1]?.level).toBe(4)
		expect(view.rows[0]?.cells[0]?.level).toBe(0)
	})

	it("survives an empty heatmap", () => {
		expect(toOrderHeatmap(dashboardFixture({ heatmap: [] })).isEmpty).toBe(true)
	})
})
