import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toAttention } from "@web/routes/_authenticated/dashboard/_hooks/to-attention"
import type { TDashboardStockProduct } from "@web/routes/_authenticated/dashboard/_schema"
import { describe, expect, it } from "vitest"

function product(id: string, stock: number, overrides: Partial<TDashboardStockProduct> = {}) {
	return {
		id,
		name: `Produk ${id}`,
		description: "x",
		price: 1000,
		stock,
		soldCount: 0,
		ratingAverage: null,
		ratingCount: 0,
		imageUrls: [`https://cdn.example.com/${id}.webp`],
		createdAt: null,
		updatedAt: null,
		...overrides,
	} satisfies TDashboardStockProduct
}

describe("toAttention", () => {
	it("keeps only products at or under the limit, empty shelves first", () => {
		const view = toAttention(
			dashboardFixture(),
			[product("a", 5), product("b", 0), product("c", 6), product("d", 2)],
			8,
		)

		expect(view.items.map((item) => item.id)).toEqual(["b", "d", "a"])
		expect(view.items[0]?.isOut).toBe(true)
		expect(view.items[0]?.status).toBe("Habis")
		expect(view.items[1]?.status).toBe("Sisa 2")
	})

	it("names a best seller by its rank and others by how many sold", () => {
		const view = toAttention(
			dashboardFixture(),
			[product("p1", 0), product("x", 0, { soldCount: 1_250 })],
			8,
		)

		expect(view.items.find((item) => item.id === "p1")?.note).toBe("terlaris #1")
		expect(view.items.find((item) => item.id === "x")?.note).toBe("terjual 1.250")
		expect(view.items[0]?.id).toBe("p1")
	})

	it("counts every product that needs attention from the server totals", () => {
		const view = toAttention(dashboardFixture(), [product("a", 0)], 8)

		expect(view.countLabel).toBe("3 produk")
		expect(view.outLabel).toBe("1 tidak bisa dibeli")
	})

	it("hides the red chip when nothing is out of stock", () => {
		const view = toAttention(
			dashboardFixture({
				inventory: {
					activeProducts: 4,
					outOfStock: 0,
					lowStock: 1,
					healthy: 3,
					lowStockThreshold: 5,
				},
			}),
			[product("a", 4)],
			8,
		)

		expect(view.outLabel).toBeNull()
	})

	it("caps the list, copes with no photo and is empty when everything is fine", () => {
		const many = Array.from({ length: 12 }, (_, index) =>
			product(String(index), 0, { imageUrls: [] }),
		)

		expect(toAttention(dashboardFixture(), many, 8).items).toHaveLength(8)
		expect(toAttention(dashboardFixture(), many, 8).items[0]?.imageUrl).toBeNull()
		expect(toAttention(dashboardFixture(), [product("a", 99)], 8).isEmpty).toBe(true)
		expect(toAttention(dashboardFixture(), [], 8).isEmpty).toBe(true)
	})

	it("labels the stock button with the product for screen readers", () => {
		const [item] = toAttention(dashboardFixture(), [product("a", 0)], 8).items

		expect(item?.actionLabel).toBe("Atur stok Produk a")
		expect(item?.product.id).toBe("a")
	})
})
