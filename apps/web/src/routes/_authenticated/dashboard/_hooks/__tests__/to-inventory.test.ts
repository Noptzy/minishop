import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import {
	toInventory,
	toLowStockItems,
} from "@web/routes/_authenticated/dashboard/_hooks/to-inventory"
import type { TDashboardStockProduct } from "@web/routes/_authenticated/dashboard/_schema"
import { describe, expect, it } from "vitest"

function product(id: string, stock: number): TDashboardStockProduct {
	return {
		id,
		name: `Produk ${id}`,
		description: "x",
		price: 1000,
		stock,
		soldCount: 0,
		ratingAverage: null,
		ratingCount: 0,
		imageUrls: [],
		createdAt: null,
		updatedAt: null,
	}
}

describe("toInventory", () => {
	it("maps the three stock states to ring segments and a legend", () => {
		const inventory = toInventory(dashboardFixture())

		expect(inventory.segments.map((segment) => [segment.id, segment.value])).toEqual([
			["healthy", 7],
			["low", 2],
			["out", 1],
		])
		expect(inventory.legend.map((item) => item.countLabel)).toEqual(["7", "2", "1"])
		expect(inventory.totalLabel).toBe("10 produk aktif")
	})

	it("mentions the real low stock limit from the server", () => {
		expect(toInventory(dashboardFixture()).legend[1]?.label).toContain("5")
	})

	it("handles a shop without products", () => {
		const inventory = toInventory(
			dashboardFixture({
				inventory: {
					activeProducts: 0,
					outOfStock: 0,
					lowStock: 0,
					healthy: 0,
					lowStockThreshold: 5,
				},
			}),
		)

		expect(inventory.segments.every((segment) => segment.value === 0)).toBe(true)
		expect(inventory.totalLabel).toBe("0 produk aktif")
	})
})

describe("toLowStockItems", () => {
	it("keeps only products at or under the limit and flags empty shelves", () => {
		const items = toLowStockItems([product("a", 0), product("b", 5), product("c", 6)], 5)

		expect(items.map((item) => item.id)).toEqual(["a", "b"])
		expect(items[0]?.isOut).toBe(true)
		expect(items[1]?.isOut).toBe(false)
	})

	it("returns nothing when every product is fine", () => {
		expect(toLowStockItems([product("a", 99)], 5)).toEqual([])
		expect(toLowStockItems([], 5)).toEqual([])
	})
})

describe("toInventory healthy share", () => {
	it("rounds the healthy share to a whole percent", () => {
		expect(toInventory(dashboardFixture()).healthyPercentLabel).toBe("70%")
	})

	it("shows zero percent, not NaN, for a shop without products", () => {
		const inventory = toInventory(
			dashboardFixture({
				inventory: {
					activeProducts: 0,
					outOfStock: 0,
					lowStock: 0,
					healthy: 0,
					lowStockThreshold: 5,
				},
			}),
		)

		expect(inventory.healthyPercentLabel).toBe("0%")
	})
})
