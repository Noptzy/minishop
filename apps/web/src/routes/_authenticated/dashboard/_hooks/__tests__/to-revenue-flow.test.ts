import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import {
	OTHER_PRODUCTS_ID,
	toRevenueFlow,
	truncateLabel,
} from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-flow"
import { formatRupiah } from "@web/utils"
import { describe, expect, it } from "vitest"

describe("truncateLabel", () => {
	it("keeps a short label and cuts a long one with an ellipsis", () => {
		expect(truncateLabel("Kaos")).toBe("Kaos")
		expect(truncateLabel("A".repeat(22))).toBe("A".repeat(22))
		expect(truncateLabel("A".repeat(23))).toBe(`${"A".repeat(21)}…`)
	})
})

describe("toRevenueFlow", () => {
	it("sends each category into its own top products and the rest into other products", () => {
		const view = toRevenueFlow(dashboardFixture())
		const links = view.layout.links.map((link) => [link.sourceId, link.targetId, link.value])

		expect(links).toContainEqual(["c1", "p1", 1_246_000])
		expect(links).toContainEqual(["c1", OTHER_PRODUCTS_ID, 2_000_000 - 1_246_000])
		expect(links).toContainEqual(["c2", "p2", 825_000])
		expect(links).toContainEqual(["c2", OTHER_PRODUCTS_ID, 1_000_000 - 825_000])
	})

	it("leaves out a category that has no top product", () => {
		const view = toRevenueFlow(dashboardFixture())

		expect(view.layout.sources.map((node) => node.id)).toEqual(["c1", "c2"])
	})

	it("is empty when nothing was sold", () => {
		const view = toRevenueFlow(dashboardFixture({ categories: [], topProducts: [] }))

		expect(view.isEmpty).toBe(true)
	})

	it("never produces a negative flow when top products add up to more than the category", () => {
		const view = toRevenueFlow(
			dashboardFixture({
				categories: [{ categoryId: "c1", name: "Fashion", quantity: 1, revenue: 100 }],
				topProducts: [
					{ productId: "p1", name: "Kaos", categoryId: "c1", quantity: 1, revenue: 500 },
				],
			}),
		)

		expect(view.layout.links.every((link) => link.value > 0)).toBe(true)
		expect(view.layout.links).toHaveLength(1)
	})

	it("names a flow in plain words with full names and rupiah", () => {
		const view = toRevenueFlow(dashboardFixture())

		expect(view.linkTitle("c1", "p1", 1_246_000)).toBe(
			m.dashboard_flow_link({
				from: "Fashion",
				to: "Kaos Katun Premium Polos",
				revenue: formatRupiah(1_246_000),
			}),
		)
		expect(view.linkTitle("c1", OTHER_PRODUCTS_ID, 5)).toContain(m.dashboard_flow_other())
	})

	it("shortens long product names on the chart but not in the tooltip", () => {
		const view = toRevenueFlow(
			dashboardFixture({
				categories: [{ categoryId: "c1", name: "Fashion", quantity: 1, revenue: 900 }],
				topProducts: [
					{
						productId: "p1",
						name: "Nama produk yang sangat panjang sekali",
						categoryId: "c1",
						quantity: 1,
						revenue: 900,
					},
				],
			}),
		)

		expect(view.layout.targets[0]?.label.endsWith("…")).toBe(true)
		expect(view.linkTitle("c1", "p1", 900)).toContain("Nama produk yang sangat panjang sekali")
	})
})
