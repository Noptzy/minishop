import { RiBox3Fill, RiCoinsFill, RiShoppingBasket2Fill, RiWallet3Fill } from "@remixicon/react"
import { percentChange, type TDeltaDirection } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatPercent, formatRupiah } from "@web/utils"
import type { ComponentType } from "react"

export const STAT_TONE = {
	emerald: "emerald",
	blue: "blue",
	purple: "purple",
	orange: "orange",
} as const

export type TStatTone = (typeof STAT_TONE)[keyof typeof STAT_TONE]

export type TStatView = {
	id: string
	label: string
	value: string
	caption: string
	hint: string
	hintLabel: string
	tone: TStatTone
	icon: ComponentType<{ className?: string }>
	deltaDirection: TDeltaDirection
	deltaLabel: string
}

type TDelta = { direction: TDeltaDirection; label: string }

type TStatInput = {
	id: string
	label: string
	hint: string
	tone: TStatTone
	icon: TStatView["icon"]
	value: string
	current: number
	previous: number
}

export function toDelta(current: number, previous: number): TDelta {
	const change = percentChange(current, previous)

	if (change === null) return { direction: "new", label: m.dashboard_delta_new() }
	if (change > 0) return { direction: "up", label: formatPercent(change) }
	if (change < 0) return { direction: "down", label: formatPercent(change) }
	return { direction: "flat", label: formatPercent(0) }
}

function stat(input: TStatInput, days: number): TStatView {
	const delta = toDelta(input.current, input.previous)

	return {
		id: input.id,
		label: input.label,
		value: input.value,
		hint: input.hint,
		hintLabel: m.dashboard_stat_about({ label: input.label }),
		tone: input.tone,
		icon: input.icon,
		caption: m.dashboard_stat_caption({ days }),
		deltaDirection: delta.direction,
		deltaLabel: delta.label,
	}
}

export function toStats(dashboard: TDashboard, days: number): TStatView[] {
	const { totals, previousTotals } = dashboard

	return [
		stat(
			{
				id: "revenue",
				label: m.dashboard_stat_revenue(),
				hint: m.dashboard_stat_revenue_hint(),
				tone: STAT_TONE.emerald,
				icon: RiCoinsFill,
				value: formatRupiah(totals.revenue),
				current: totals.revenue,
				previous: previousTotals.revenue,
			},
			days,
		),
		stat(
			{
				id: "orders",
				label: m.dashboard_stat_orders(),
				hint: m.dashboard_stat_orders_hint(),
				tone: STAT_TONE.blue,
				icon: RiShoppingBasket2Fill,
				value: formatNumber(totals.orders),
				current: totals.orders,
				previous: previousTotals.orders,
			},
			days,
		),
		stat(
			{
				id: "average",
				label: m.dashboard_stat_average(),
				hint: m.dashboard_stat_average_hint(),
				tone: STAT_TONE.purple,
				icon: RiWallet3Fill,
				value: formatRupiah(totals.averageOrderValue),
				current: totals.averageOrderValue,
				previous: previousTotals.averageOrderValue,
			},
			days,
		),
		stat(
			{
				id: "items",
				label: m.dashboard_stat_items(),
				hint: m.dashboard_stat_items_hint(),
				tone: STAT_TONE.orange,
				icon: RiBox3Fill,
				value: formatNumber(totals.itemsSold),
				current: totals.itemsSold,
				previous: previousTotals.itemsSold,
			},
			days,
		),
	]
}
