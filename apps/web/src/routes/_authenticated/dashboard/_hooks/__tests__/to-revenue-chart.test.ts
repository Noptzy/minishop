import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toRevenueChart } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-chart"
import { describe, expect, it } from "vitest"

describe("toRevenueChart", () => {
	it("creates one point per day with a readable tooltip", () => {
		const chart = toRevenueChart(dashboardFixture(), 7)

		expect(chart.view.points).toHaveLength(3)
		expect(chart.view.points[0]?.valueLabel).toContain("1 pesanan")
		expect(chart.view.points[2]?.valueLabel).toContain("4 pesanan")
	})

	it("labels the x axis on the last day and steps back evenly", () => {
		const daily = Array.from({ length: 30 }, (_, index) => ({
			date: `2026-11-${String(index + 1).padStart(2, "0")}`,
			orders: 1,
			revenue: 100_000,
		}))
		const chart = toRevenueChart(dashboardFixture({ daily }), 30)

		expect(chart.view.xLabels.at(-1)?.id).toBe("2026-11-30")
		expect(chart.view.xLabels.map((label) => label.id)).toEqual([
			"2026-11-05",
			"2026-11-10",
			"2026-11-15",
			"2026-11-20",
			"2026-11-25",
			"2026-11-30",
		])
	})

	it("labels every second day on a one week chart, ending on the last day", () => {
		const daily = Array.from({ length: 7 }, (_, index) => ({
			date: `2026-12-0${index + 1}`,
			orders: 0,
			revenue: 0,
		}))

		const labels = toRevenueChart(dashboardFixture({ daily }), 7).view.xLabels

		expect(labels.map((label) => label.id)).toEqual([
			"2026-12-01",
			"2026-12-03",
			"2026-12-05",
			"2026-12-07",
		])
	})

	it("leads with the period total against the period before", () => {
		const chart = toRevenueChart(dashboardFixture(), 30)

		expect(chart.total.label).toBe("Pendapatan harian")
		expect(chart.total.value.replace(/\s/g, " ")).toBe("Rp 3.600.000")
		expect(chart.total.deltaDirection).toBe("up")
		expect(chart.total.deltaLabel).toBe("+20%")
		expect(chart.total.compare).toContain("30 hari sebelumnya")
	})

	it("gives every day its own headline compared with the same day before", () => {
		const chart = toRevenueChart(dashboardFixture(), 7)

		expect(chart.days).toHaveLength(3)
		expect(chart.days[0]?.deltaLabel).toBe("-50%")
		expect(chart.days[1]?.deltaDirection).toBe("flat")
		expect(chart.days[2]?.deltaLabel).toBe("+33,3%")
		expect(chart.days[2]?.compare).toContain("hari yang sama")
	})

	it("draws the period before as a dashed comparison line", () => {
		expect(toRevenueChart(dashboardFixture(), 7).view.comparePath).toMatch(/^M0 /)
	})

	it("treats a missing earlier day as zero and calls a jump from zero new", () => {
		const chart = toRevenueChart(dashboardFixture({ previousDaily: [] }), 7)

		expect(chart.days[0]?.deltaDirection).toBe("new")
		expect(chart.view.comparePath).toMatch(/^M0 /)
	})

	it("flags a shop without orders as empty", () => {
		const empty = dashboardFixture({
			totals: { orders: 0, revenue: 0, itemsSold: 0, averageOrderValue: 0 },
		})

		expect(toRevenueChart(empty, 7).isEmpty).toBe(true)
		expect(toRevenueChart(dashboardFixture(), 7).isEmpty).toBe(false)
	})

	it("survives an empty series", () => {
		const chart = toRevenueChart(dashboardFixture({ daily: [] }), 7)

		expect(chart.view.points).toEqual([])
		expect(chart.view.linePath).toBe("")
	})

	it("formats the y axis in compact rupiah", () => {
		const labels = toRevenueChart(dashboardFixture(), 7).view.ticks.map((tick) => tick.label)

		expect(labels[0]).toBe("Rp 0")
		expect(labels.at(-1)).toMatch(/^Rp /)
	})
})
