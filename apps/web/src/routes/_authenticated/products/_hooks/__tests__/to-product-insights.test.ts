import { insightsFixture } from "@web/routes/_authenticated/products/_hooks/__tests__/product-fixtures"
import {
	toProductSalesChart,
	toProductStats,
} from "@web/routes/_authenticated/products/_hooks/to-product-insights"
import { describe, expect, it } from "vitest"

const plain = (text: string) => text.replace(/\s/g, " ")
const ZERO = { orders: 0, unitsSold: 0, revenue: 0 }

describe("toProductStats", () => {
	it("compares revenue, units and orders with the period before", () => {
		const stats = toProductStats(insightsFixture(), 7)

		expect(stats.map((stat) => stat.id)).toEqual(["revenue", "units", "orders"])
		expect(plain(stats[0]?.value ?? "")).toBe("Rp 510.000")
		expect(stats[0]?.deltaDirection).toBe("up")
		expect(stats[1]?.value).toBe("6 pcs")
		expect(stats[2]?.value).toBe("4")
		expect(stats.every((stat) => stat.caption === "vs 7 hari sebelumnya")).toBe(true)
	})

	it("marks a first sale as new and a stopped product as down", () => {
		const fresh = toProductStats(insightsFixture({ previousTotals: ZERO }), 7)
		const stopped = toProductStats(insightsFixture({ totals: ZERO }), 7)

		expect(fresh[0]?.deltaDirection).toBe("new")
		expect(stopped[0]?.deltaDirection).toBe("down")
	})
})

describe("toProductSalesChart", () => {
	it("plots one point per day with last period as the dashed line", () => {
		const chart = toProductSalesChart(insightsFixture(), 7)

		expect(chart.view.points).toHaveLength(7)
		expect(chart.days).toHaveLength(7)
		expect(chart.isEmpty).toBe(false)
		expect(plain(chart.total.value)).toBe("Rp 510.000")
		expect(plain(chart.days[5]?.value ?? "")).toBe("Rp 255.000")
	})

	it("is empty only when nothing sold in either period", () => {
		const quiet = insightsFixture({ totals: ZERO, previousTotals: ZERO })
		const onlyBefore = insightsFixture({ totals: ZERO })

		expect(toProductSalesChart(quiet, 7).isEmpty).toBe(true)
		expect(toProductSalesChart(onlyBefore, 7).isEmpty).toBe(false)
	})

	it("treats a missing previous day as zero instead of breaking", () => {
		const chart = toProductSalesChart(insightsFixture({ previousDaily: [] }), 7)

		expect(chart.days[1]?.deltaDirection).toBe("new")
		expect(chart.days[0]?.deltaDirection).toBe("flat")
	})
})
