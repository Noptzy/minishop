import { RiBox3Line, RiCoinsLine, RiShoppingBag3Line, RiWallet3Line } from "@remixicon/react"
import { percentChange, type TDeltaDirection } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatPercent, formatRupiah } from "@web/utils"
import type { ComponentType } from "react"

export type TStatView = {
	id: string
	label: string
	value: string
	caption: string
	icon: ComponentType<{ className?: string }>
	deltaDirection: TDeltaDirection
	deltaLabel: string
}

type TDelta = { direction: TDeltaDirection; label: string }

export function toDelta(current: number, previous: number): TDelta {
	const change = percentChange(current, previous)

	if (change === null) return { direction: "new", label: m.dashboard_delta_new() }
	if (change > 0) return { direction: "up", label: formatPercent(change) }
	if (change < 0) return { direction: "down", label: formatPercent(change) }
	return { direction: "flat", label: formatPercent(0) }
}

function stat(
	id: string,
	label: string,
	icon: TStatView["icon"],
	value: string,
	current: number,
	previous: number,
	days: number,
): TStatView {
	const delta = toDelta(current, previous)

	return {
		id,
		label,
		icon,
		value,
		caption: m.dashboard_stat_caption({ days }),
		deltaDirection: delta.direction,
		deltaLabel: delta.label,
	}
}

export function toStats(dashboard: TDashboard, days: number): TStatView[] {
	const { totals, previousTotals } = dashboard

	return [
		stat(
			"revenue",
			m.dashboard_stat_revenue(),
			RiWallet3Line,
			formatRupiah(totals.revenue),
			totals.revenue,
			previousTotals.revenue,
			days,
		),
		stat(
			"orders",
			m.dashboard_stat_orders(),
			RiShoppingBag3Line,
			formatNumber(totals.orders),
			totals.orders,
			previousTotals.orders,
			days,
		),
		stat(
			"average",
			m.dashboard_stat_average(),
			RiCoinsLine,
			formatRupiah(totals.averageOrderValue),
			totals.averageOrderValue,
			previousTotals.averageOrderValue,
			days,
		),
		stat(
			"items",
			m.dashboard_stat_items(),
			RiBox3Line,
			formatNumber(totals.itemsSold),
			totals.itemsSold,
			previousTotals.itemsSold,
			days,
		),
	]
}
