import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toDelta, toStats } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import { describe, expect, it } from "vitest"

describe("toDelta", () => {
	it("marks growth, decline and no change", () => {
		expect(toDelta(120, 100)).toEqual({ direction: "up", label: "+20%" })
		expect(toDelta(80, 100)).toEqual({ direction: "down", label: "-20%" })
		expect(toDelta(100, 100)).toEqual({ direction: "flat", label: "0%" })
	})

	it("uses one decimal and Indonesian separators", () => {
		expect(toDelta(112_345, 100_000).label).toBe("+12,3%")
	})

	it("calls a first sale new instead of dividing by zero", () => {
		expect(toDelta(5, 0)).toEqual({ direction: "new", label: "Baru" })
	})

	it("treats zero against zero as flat", () => {
		expect(toDelta(0, 0).direction).toBe("flat")
	})

	it("shows a full drop", () => {
		expect(toDelta(0, 100)).toEqual({ direction: "down", label: "-100%" })
	})
})

describe("toStats", () => {
	it("builds four stats in a fixed order with the comparison period", () => {
		const stats = toStats(dashboardFixture(), 7)

		expect(stats.map((stat) => stat.id)).toEqual(["revenue", "orders", "average", "items"])
		expect(stats.every((stat) => stat.caption === "vs 7 hari sebelumnya")).toBe(true)
	})

	it("gives every stat its own tile color, plain-words hint and hint label", () => {
		const stats = toStats(dashboardFixture(), 7)

		expect(stats.map((stat) => stat.tone)).toEqual(["emerald", "blue", "purple", "orange"])
		expect(stats.every((stat) => stat.hint.length > 20)).toBe(true)
		expect(stats[0]?.hintLabel).toBe("Tentang Pendapatan")
	})

	it("formats money in rupiah and counts with grouping", () => {
		const [revenue, orders] = toStats(dashboardFixture(), 7)

		expect(revenue?.value.replace(/\s/g, " ")).toBe("Rp 3.600.000")
		expect(orders?.value).toBe("12")
	})

	it("shows a calm empty shop without NaN or Infinity", () => {
		const empty = dashboardFixture({
			totals: { orders: 0, revenue: 0, itemsSold: 0, averageOrderValue: 0 },
			previousTotals: { orders: 0, revenue: 0, itemsSold: 0, averageOrderValue: 0 },
		})

		for (const stat of toStats(empty, 30)) {
			expect(stat.value).not.toMatch(/NaN|Infinity/)
			expect(stat.deltaDirection).toBe("flat")
		}
	})

	it("keeps every label in Indonesian and free of raw keys", () => {
		for (const stat of toStats(dashboardFixture(), 30)) {
			expect(stat.label).not.toMatch(/dashboard_/)
			expect(stat.label.length).toBeGreaterThan(3)
		}
	})
})
