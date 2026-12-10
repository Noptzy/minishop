import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import {
	isoWeekdayOf,
	toOrderCalendar,
} from "@web/routes/_authenticated/dashboard/_hooks/to-order-calendar"
import { formatCalendarDayLong } from "@web/utils"
import { describe, expect, it } from "vitest"

function daily(startDate: string, counts: number[]) {
	const [year = 0, month = 1, day = 1] = startDate.split("-").map(Number)
	return counts.map((orders, index) => {
		const date = new Date(Date.UTC(year, month - 1, day + index)).toISOString().slice(0, 10)
		return { date, orders, revenue: orders * 1000 }
	})
}

describe("isoWeekdayOf", () => {
	it("counts Monday as 1 and Sunday as 7", () => {
		expect(isoWeekdayOf("2026-12-07")).toBe(1)
		expect(isoWeekdayOf("2026-12-10")).toBe(4)
		expect(isoWeekdayOf("2026-12-13")).toBe(7)
	})
})

describe("toOrderCalendar", () => {
	it("puts each day in the column of its week and the row of its weekday", () => {
		const view = toOrderCalendar(
			dashboardFixture({ daily: daily("2026-12-07", [1, 2, 3, 4, 5, 6, 7, 8]) }),
		)

		expect(view.columns).toHaveLength(2)
		expect(view.rows).toHaveLength(7)
		expect(view.rows[0]?.cells[0]?.label).toContain("1 pesanan")
		expect(view.rows[6]?.cells[0]?.label).toContain("7 pesanan")
		expect(view.rows[0]?.cells[1]?.label).toContain("8 pesanan")
	})

	it("leaves the days before the first date and after the last date blank, not zero", () => {
		const view = toOrderCalendar(dashboardFixture({ daily: daily("2026-12-09", [2, 3, 4]) }))

		expect(view.rows[0]?.cells[0]?.isBlank).toBe(true)
		expect(view.rows[1]?.cells[0]?.isBlank).toBe(true)
		expect(view.rows[2]?.cells[0]?.isBlank).toBeFalsy()
		expect(view.rows[5]?.cells[0]?.isBlank).toBe(true)
		expect(view.rows[6]?.cells[0]?.isBlank).toBe(true)
	})

	it("lights the busiest day at the top level and a quiet day at zero", () => {
		const view = toOrderCalendar(dashboardFixture({ daily: daily("2026-12-07", [0, 10, 5]) }))

		expect(view.rows[1]?.cells[0]?.level).toBe(4)
		expect(view.rows[0]?.cells[0]?.level).toBe(0)
		expect(view.isEmpty).toBe(false)
	})

	it("describes a day with its long date and count for screen readers", () => {
		const view = toOrderCalendar(dashboardFixture({ daily: daily("2026-12-07", [3]) }))

		expect(view.rows[0]?.cells[0]?.label).toBe(
			m.dashboard_calendar_cell({ date: formatCalendarDayLong("2026-12-07"), count: "3" }),
		)
	})

	it("is empty with no rows when there is no data, and empty when nothing was ordered", () => {
		expect(toOrderCalendar(dashboardFixture({ daily: [] }))).toEqual({
			rows: [],
			columns: [],
			isEmpty: true,
		})
		expect(
			toOrderCalendar(dashboardFixture({ daily: daily("2026-12-07", [0, 0, 0]) })).isEmpty,
		).toBe(true)
	})

	it("builds about thirteen week columns for ninety days", () => {
		const view = toOrderCalendar(
			dashboardFixture({ daily: daily("2026-09-12", new Array(90).fill(1)) }),
		)

		expect(view.columns.length).toBeGreaterThanOrEqual(13)
		expect(view.columns.length).toBeLessThanOrEqual(14)
		expect(view.rows.every((row) => row.cells.length === view.columns.length)).toBe(true)
	})

	it("labels the first week and the weeks that start a new month, and leaves the rest empty", () => {
		const view = toOrderCalendar(
			dashboardFixture({ daily: daily("2026-11-30", new Array(21).fill(1)) }),
		)

		expect(view.columns[0]?.label).not.toBe("")
		expect(view.columns.filter((column) => column.label !== "").length).toBeLessThan(
			view.columns.length,
		)
	})
})
