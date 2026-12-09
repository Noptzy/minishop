import type { TChartSegment, TChartTone } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type {
	TDashboard,
	TDashboardStockProduct,
} from "@web/routes/_authenticated/dashboard/_schema"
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
	countLabel: string
	tone: TChartTone
}
export type TLowStockItem = { id: string; name: string; stockLabel: string; isOut: boolean }

export type TInventory = {
	segments: TChartSegment[]
	legend: TInventoryLegend[]
	totalLabel: string
	healthyPercentLabel: string
}

export function toInventory(dashboard: TDashboard): TInventory {
	const { inventory } = dashboard

	return {
		segments: [
			{ id: INVENTORY_TONE.healthy, value: inventory.healthy, tone: "primary" },
			{ id: INVENTORY_TONE.low, value: inventory.lowStock, tone: "muted" },
			{ id: INVENTORY_TONE.out, value: inventory.outOfStock, tone: "danger" },
		],
		legend: [
			{
				id: INVENTORY_TONE.healthy,
				label: m.dashboard_inventory_healthy(),
				countLabel: formatNumber(inventory.healthy),
				tone: "primary",
			},
			{
				id: INVENTORY_TONE.low,
				label: m.dashboard_inventory_low({ limit: inventory.lowStockThreshold }),
				countLabel: formatNumber(inventory.lowStock),
				tone: "muted",
			},
			{
				id: INVENTORY_TONE.out,
				label: m.dashboard_inventory_out(),
				countLabel: formatNumber(inventory.outOfStock),
				tone: "danger",
			},
		],
		totalLabel: m.dashboard_inventory_total({ count: formatNumber(inventory.activeProducts) }),
		healthyPercentLabel:
			inventory.activeProducts === 0
				? "0%"
				: `${Math.round((inventory.healthy / inventory.activeProducts) * 100)}%`,
	}
}

export function toLowStockItems(
	products: TDashboardStockProduct[],
	limit: number,
): TLowStockItem[] {
	return products
		.filter((product) => product.stock <= limit)
		.map((product) => ({
			id: product.id,
			name: product.name,
			stockLabel: m.product_stock_value({ stock: formatNumber(product.stock) }),
			isOut: product.stock === 0,
		}))
}
