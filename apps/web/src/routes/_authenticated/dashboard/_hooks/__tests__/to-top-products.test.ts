import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toTopProducts } from "@web/routes/_authenticated/dashboard/_hooks/to-top-products"
import { describe, expect, it } from "vitest"

describe("toTopProducts", () => {
	it("ranks by revenue with the category name, color and cover photo", () => {
		const top = toTopProducts(dashboardFixture())

		expect(top.byRevenue.map((row) => row.id)).toEqual(["p1", "p2"])
		expect(top.byRevenue[0]?.caption).toBe("Fashion")
		expect(top.byRevenue[0]?.tone).toBe(0)
		expect(top.byRevenue[0]?.imageUrl).toBe("https://cdn.example.com/kaos-1.webp")
		expect(top.byRevenue[1]?.imageUrl).toBeNull()
		expect(top.byRevenue[0]?.valueLabel.replace(/\s/g, " ")).toBe("Rp 1,2 jt")
		expect(top.leaderName).toBe("Kaos Katun Premium Polos")
	})

	it("ranks by units sold on the second tab", () => {
		const top = toTopProducts(
			dashboardFixture({
				topProducts: [
					{
						productId: "a",
						name: "Mahal",
						categoryId: "c1",
						quantity: 1,
						revenue: 900,
						imageUrl: null,
					},
					{
						productId: "b",
						name: "Laris",
						categoryId: "c9",
						quantity: 1_500,
						revenue: 100,
						imageUrl: null,
					},
				],
			}),
		)

		expect(top.byUnits.map((row) => row.id)).toEqual(["b", "a"])
		expect(top.byUnits[0]?.valueLabel).toBe("1.500 barang")
		expect(top.byUnits[0]?.caption).toBe("")
		expect(top.byUnits[0]?.tone).toBe(-1)
	})

	it("is empty without best sellers and never mutates the response", () => {
		const dashboard = dashboardFixture()
		const before = dashboard.topProducts.map((product) => product.productId)

		toTopProducts(dashboard)

		expect(dashboard.topProducts.map((product) => product.productId)).toEqual(before)
		expect(toTopProducts(dashboardFixture({ topProducts: [] }))).toMatchObject({
			isEmpty: true,
			leaderName: "",
			byRevenue: [],
		})
	})
})
