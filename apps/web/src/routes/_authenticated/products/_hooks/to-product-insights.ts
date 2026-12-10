import { RiBox3Fill, RiCoinsFill, RiShoppingBasket2Fill } from "@remixicon/react"
import { buildAreaView, type TAreaChartView } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { X_LABEL_SLOTS } from "@web/routes/_authenticated/dashboard/_constants"
import type { TRevenueHeadline } from "@web/routes/_authenticated/dashboard/_hooks/to-revenue-chart"
import {
	STAT_TONE,
	type TStatView,
	toDelta,
} from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import type { TProductInsights } from "@web/routes/_authenticated/products/_schema"
import {
	formatCalendarDay,
	formatCalendarDayLong,
	formatCompactRupiah,
	formatNumber,
	formatRupiah,
} from "@web/utils"

export type TProductSalesChart = {
	view: TAreaChartView
	total: TRevenueHeadline
	days: TRevenueHeadline[]
	isEmpty: boolean
}

type TStatInput = Pick<TStatView, "id" | "label" | "hint" | "tone" | "icon" | "value"> & {
	current: number
	previous: number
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

export function toProductStats(insights: TProductInsights, days: number): TStatView[] {
	const { totals, previousTotals } = insights

	return [
		stat(
			{
				id: "revenue",
				label: m.product_stat_revenue(),
				hint: m.product_stat_revenue_hint(),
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
				id: "units",
				label: m.product_stat_units(),
				hint: m.product_stat_units_hint(),
				tone: STAT_TONE.blue,
				icon: RiBox3Fill,
				value: m.product_stock_value({ stock: formatNumber(totals.unitsSold) }),
				current: totals.unitsSold,
				previous: previousTotals.unitsSold,
			},
			days,
		),
		stat(
			{
				id: "orders",
				label: m.product_stat_orders(),
				hint: m.product_stat_orders_hint(),
				tone: STAT_TONE.purple,
				icon: RiShoppingBasket2Fill,
				value: formatNumber(totals.orders),
				current: totals.orders,
				previous: previousTotals.orders,
			},
			days,
		),
	]
}

export function toProductSalesChart(insights: TProductInsights, days: number): TProductSalesChart {
	const labelEvery = Math.max(1, Math.ceil(days / X_LABEL_SLOTS))
	const previous = insights.previousDaily
	const totalDelta = toDelta(insights.totals.revenue, insights.previousTotals.revenue)

	return {
		view: buildAreaView(
			insights.daily.map((day, index) => ({
				id: day.date,
				value: day.revenue,
				compareValue: previous[index]?.revenue ?? 0,
				label: formatCalendarDayLong(day.date),
				valueLabel: m.product_chart_value({
					revenue: formatRupiah(day.revenue),
					units: formatNumber(day.unitsSold),
				}),
				axisLabel: formatCalendarDay(day.date),
			})),
			{ formatTick: formatCompactRupiah, labelEvery },
		),
		total: {
			label: m.product_chart_title(),
			value: formatRupiah(insights.totals.revenue),
			deltaDirection: totalDelta.direction,
			deltaLabel: totalDelta.label,
			compare: m.dashboard_revenue_compare_total({
				amount: formatRupiah(insights.previousTotals.revenue),
				days,
			}),
		},
		days: insights.daily.map((day, index) => {
			const before = previous[index]?.revenue ?? 0
			const delta = toDelta(day.revenue, before)
			return {
				label: formatCalendarDayLong(day.date),
				value: formatRupiah(day.revenue),
				deltaDirection: delta.direction,
				deltaLabel: delta.label,
				compare: m.dashboard_revenue_compare_day({ amount: formatRupiah(before) }),
			}
		}),
		isEmpty: insights.totals.orders === 0 && insights.previousTotals.orders === 0,
	}
}
