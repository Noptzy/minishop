import type { TChartSegment, TChartTone } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber } from "@web/utils"

export const INVENTORY_TONE = {
	healthy: "healthy",
	low: "low",
	out: "out",
} as const

export type TInventoryTone = (typeof INVENTORY_TONE)[keyof typeof INVENTORY_TONE]

export type TInventoryLegend = {
	id: TInventoryTone
	label: string
	note: string
	countLabel: string
	tone: TChartTone
}

export type TInventory = {
	segments: TChartSegment[]
	legend: TInventoryLegend[]
	headline: string
	caption: string
	isEmpty: boolean
}

function percentLabel(count: number, total: number): string {
	return total === 0 ? "0%" : `${Math.round((count / total) * 100)}%`
}

export function toInventory(dashboard: TDashboard): TInventory {
	const { inventory } = dashboard
	const limit = formatNumber(inventory.lowStockThreshold)
	const states = [
		{
			id: INVENTORY_TONE.healthy,
			count: inventory.healthy,
			tone: "success",
			label: m.dashboard_inventory_healthy(),
			note: m.dashboard_inventory_healthy_note({ limit }),
		},
		{
			id: INVENTORY_TONE.low,
			count: inventory.lowStock,
			tone: "warning",
			label: m.dashboard_inventory_low(),
			note: m.dashboard_inventory_low_note({ limit }),
		},
		{
			id: INVENTORY_TONE.out,
			count: inventory.outOfStock,
			tone: "danger",
			label: m.dashboard_inventory_out(),
			note: m.dashboard_inventory_out_note(),
		},
	] as const

	return {
		segments: states.map((state) => ({
			id: state.id,
			value: state.count,
			tone: state.tone,
			tip: {
				title: state.label,
				value: m.dashboard_inventory_tip_value({
					count: formatNumber(state.count),
					total: formatNumber(inventory.activeProducts),
					percent: percentLabel(state.count, inventory.activeProducts),
				}),
			},
		})),
		legend: states.map((state) => ({
			id: state.id,
			label: state.label,
			note: state.note,
			countLabel: formatNumber(state.count),
			tone: state.tone,
		})),
		headline: m.dashboard_inventory_headline({
			healthy: formatNumber(inventory.healthy),
			active: formatNumber(inventory.activeProducts),
		}),
		caption: m.dashboard_inventory_caption({ limit }),
		isEmpty: inventory.activeProducts === 0,
	}
}
