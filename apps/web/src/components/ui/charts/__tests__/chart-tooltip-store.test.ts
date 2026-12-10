import {
	chartTooltipStore,
	hideChartTip,
	selectChartTip,
	showChartTip,
} from "@web/components/ui/charts/chart-tooltip-store"
import { afterEach, describe, expect, it } from "vitest"

const placed = { title: "Rabu", value: "5 pesanan", left: 10, top: 20, flipX: false, flipY: false }

afterEach(() => {
	hideChartTip("a")
	hideChartTip("b")
})

describe("chart tooltip store", () => {
	it("starts with nothing shown", () => {
		expect(chartTooltipStore.state).toBeNull()
	})

	it("shows a tip for the chart that asked and for nobody else", () => {
		showChartTip("a", placed)

		expect(selectChartTip(chartTooltipStore.state, "a")).toEqual(placed)
		expect(selectChartTip(chartTooltipStore.state, "b")).toBeNull()
	})

	it("lets the next chart take over, so only one tooltip exists at a time", () => {
		showChartTip("a", placed)
		showChartTip("b", { ...placed, title: "Kamis" })

		expect(selectChartTip(chartTooltipStore.state, "a")).toBeNull()
		expect(selectChartTip(chartTooltipStore.state, "b")?.title).toBe("Kamis")
	})

	it("hides only what its own chart showed", () => {
		showChartTip("b", placed)

		hideChartTip("a")
		expect(selectChartTip(chartTooltipStore.state, "b")).toEqual(placed)

		hideChartTip("b")
		expect(chartTooltipStore.state).toBeNull()
	})

	it("is safe to hide when nothing is shown", () => {
		hideChartTip("a")

		expect(chartTooltipStore.state).toBeNull()
		expect(selectChartTip(null, "a")).toBeNull()
	})
})
