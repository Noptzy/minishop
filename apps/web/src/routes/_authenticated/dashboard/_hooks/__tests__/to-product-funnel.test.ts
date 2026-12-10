import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toProductFunnel } from "@web/routes/_authenticated/dashboard/_hooks/to-product-funnel"
import { describe, expect, it } from "vitest"

describe("toProductFunnel", () => {
	it("names the four stages in plain Indonesian and keeps their order", () => {
		const view = toProductFunnel(dashboardFixture())

		expect(view.stages.map((stage) => stage.label)).toEqual([
			m.dashboard_funnel_active(),
			m.dashboard_funnel_available(),
			m.dashboard_funnel_sold(),
			m.dashboard_funnel_reviewed(),
		])
		expect(view.stages.map((stage) => stage.countLabel)).toEqual(["10", "8", "4", "2"])
	})

	it("shows the conversion of every stage except the first", () => {
		const view = toProductFunnel(dashboardFixture())

		expect(view.stages[0]?.conversionLabel).toBeNull()
		expect(view.stages[1]?.conversionLabel).toBe(m.dashboard_funnel_conversion({ percent: "80%" }))
		expect(view.stages[3]?.conversionLabel).toBe(m.dashboard_funnel_conversion({ percent: "50%" }))
	})

	it("is empty, with no conversion text, for an empty catalog", () => {
		const view = toProductFunnel(
			dashboardFixture({
				funnel: ["active", "available", "sold", "reviewed"].map((stage) => ({ stage, count: 0 })),
			}),
		)

		expect(view.isEmpty).toBe(true)
		expect(view.stages.every((stage) => stage.conversionLabel === null)).toBe(true)
	})

	it("falls back to the raw stage name for a stage the web does not know yet", () => {
		const view = toProductFunnel(dashboardFixture({ funnel: [{ stage: "shipped", count: 3 }] }))

		expect(view.stages[0]?.label).toBe("shipped")
	})

	it("survives an empty funnel", () => {
		expect(toProductFunnel(dashboardFixture({ funnel: [] }))).toEqual({
			stages: [],
			headline: "0 dari 0",
			isEmpty: true,
		})
	})

	it("leads with how many active products sold", () => {
		expect(toProductFunnel(dashboardFixture()).headline).toBe("4 dari 10")
		expect(toProductFunnel(dashboardFixture()).stages[1]?.conversionLabel).toBe("80% lanjut")
	})
})
