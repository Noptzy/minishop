import { NEUTRAL_TONE } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import {
	OTHER_PRODUCTS_ID,
	toRevenueFlow,
	truncateLabel,
} from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-flow"
import { formatRupiah } from "@web/utils"
import { describe, expect, it } from "vitest"

const linkIds = (flow: ReturnType<typeof toRevenueFlow>) => flow.view.links.map((link) => link.id)

describe("truncateLabel", () => {
	it("keeps a short label and cuts a long one with an ellipsis", () => {
		expect(truncateLabel("Kaos")).toBe("Kaos")
		expect(truncateLabel("A".repeat(22))).toBe("A".repeat(22))
		expect(truncateLabel("A".repeat(23))).toBe(`${"A".repeat(21)}…`)
	})
})

describe("toRevenueFlow", () => {
	it("sends each category into its own top products and the rest into other products", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(linkIds(flow)).toEqual([
			"c1-p1",
			`c1-${OTHER_PRODUCTS_ID}`,
			"c2-p2",
			`c2-${OTHER_PRODUCTS_ID}`,
			`c3-${OTHER_PRODUCTS_ID}`,
		])
	})

	it("keeps a category without a best seller as a source that flows into other products", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(flow.view.sources.map((node) => node.id)).toEqual(["c1", "c2", "c3"])
		expect(flow.view.groups[2]?.items.map((item) => item.label)).toEqual([m.dashboard_flow_other()])
	})

	it("orders products under their category so ribbons never cross and other products last", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(flow.view.targets.map((node) => node.id)).toEqual(["p1", "p2", OTHER_PRODUCTS_ID])
	})

	it("colors every ribbon and node by its category and other products in neutral", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(flow.view.sources.map((node) => node.tone)).toEqual([0, 1, 2])
		expect(flow.view.links.map((link) => link.tone)).toEqual([0, 0, 1, 1, 2])
		expect(flow.view.targets.map((node) => node.tone)).toEqual([0, 1, NEUTRAL_TONE])
	})

	it("states the best sellers total and their count in the headline", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(flow.headline.replace(/\s/g, " ")).toBe("Rp 2,1 jt")
		expect(flow.suffix).toBe("dari 2 produk terlaris")
	})

	it("puts the full name, rupiah and share in each tooltip", () => {
		const flow = toRevenueFlow(dashboardFixture())
		const first = flow.view.links[0]

		expect(first?.tip.title).toBe(
			m.dashboard_flow_link({ from: "Fashion", to: "Kaos Katun Premium Polos" }),
		)
		expect(first?.tip.value).toBe(`${formatRupiah(1_246_000)} (42%)`)
		expect(flow.view.targets[0]?.tip).toEqual({
			title: "Kaos Katun Premium Polos",
			value: formatRupiah(1_246_000),
		})
	})

	it("is empty when nothing was sold", () => {
		const flow = toRevenueFlow(dashboardFixture({ categories: [], topProducts: [] }))

		expect(flow.isEmpty).toBe(true)
		expect(flow.view.groups).toEqual([])
	})

	it("never produces a negative flow when top products add up to more than the category", () => {
		const flow = toRevenueFlow(
			dashboardFixture({
				categories: [{ categoryId: "c1", name: "Fashion", quantity: 1, revenue: 100 }],
				topProducts: [
					{
						productId: "p1",
						name: "Kaos",
						categoryId: "c1",
						quantity: 1,
						revenue: 500,
						imageUrl: null,
					},
				],
			}),
		)

		expect(linkIds(flow)).toEqual(["c1-p1"])
	})

	it("shortens a long category name on the chart but keeps it whole in the tooltip", () => {
		const name = "Kategori dengan nama yang sangat panjang"
		const flow = toRevenueFlow(
			dashboardFixture({
				categories: [{ categoryId: "c1", name, quantity: 1, revenue: 900 }],
				topProducts: [],
			}),
		)

		expect(flow.view.sources[0]?.label.endsWith("…")).toBe(true)
		expect(flow.view.sources[0]?.tip.title).toBe(name)
	})

	it("fills each mobile group bar by the product share of its category", () => {
		const flow = toRevenueFlow(dashboardFixture())

		expect(flow.view.groups[0]?.items.map((item) => Math.round(item.widthPercent))).toEqual([
			62, 38,
		])
	})
})
