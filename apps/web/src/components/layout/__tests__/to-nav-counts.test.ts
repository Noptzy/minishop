import { toNavCounts } from "@web/components/layout/to-nav-counts"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { describe, expect, it } from "vitest"

describe("toNavCounts", () => {
	it("shows nothing until the summary has loaded", () => {
		expect(toNavCounts(undefined)).toEqual({})
	})

	it("counts active products and today's orders as new", () => {
		const counts = toNavCounts(dashboardFixture())

		expect(counts.products).toEqual({ text: "10", label: "10 produk aktif", isNew: false })
		expect(counts.orders).toEqual({
			text: "4 baru",
			label: "4 pesanan masuk hari ini",
			isNew: true,
		})
	})

	it("hides the orders badge on a quiet day or an empty series", () => {
		const quiet = dashboardFixture({ daily: [{ date: "2026-12-10", orders: 0, revenue: 0 }] })

		expect(toNavCounts(quiet).orders).toBeUndefined()
		expect(toNavCounts(dashboardFixture({ daily: [] })).orders).toBeUndefined()
	})

	it("never shows a negative or ungrouped count", () => {
		const odd = dashboardFixture({
			inventory: {
				activeProducts: -3,
				outOfStock: 0,
				lowStock: 0,
				healthy: 0,
				lowStockThreshold: 5,
			},
			daily: [{ date: "2026-12-10", orders: 12_500, revenue: 1 }],
		})

		expect(toNavCounts(odd).products?.text).toBe("0")
		expect(toNavCounts(odd).orders?.text).toBe("12.500 baru")
	})
})
