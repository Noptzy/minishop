import { buildBreadcrumbTrail } from "@web/components/layout/breadcrumb-trail"
import { describe, expect, it } from "vitest"

describe("buildBreadcrumbTrail", () => {
	it("leads back to the product list from a product detail", () => {
		expect(buildBreadcrumbTrail("/products/01JDPRODUCT00000000ABCDEFGH")).toEqual([
			{ id: "products", label: "Produk", to: "/products" },
			{ id: "product-detail", label: "Rincian produk" },
		])
	})

	it("leads back to the order list from an order detail", () => {
		expect(buildBreadcrumbTrail("/orders/01JDORDER/")).toEqual([
			{ id: "orders", label: "Pesanan", to: "/orders" },
			{ id: "order-detail", label: "Rincian pesanan" },
		])
	})

	it("shows one crumb on list pages and falls back to the summary", () => {
		expect(buildBreadcrumbTrail("/products")).toEqual([{ id: "products", label: "Produk" }])
		expect(buildBreadcrumbTrail("/products/")).toEqual([{ id: "products", label: "Produk" }])
		expect(buildBreadcrumbTrail("/audit")).toEqual([{ id: "audit", label: "Riwayat perubahan" }])
		expect(buildBreadcrumbTrail("/")).toEqual([{ id: "dashboard", label: "Ringkasan" }])
		expect(buildBreadcrumbTrail("/unknown/page")).toEqual([{ id: "dashboard", label: "Ringkasan" }])
	})
})
