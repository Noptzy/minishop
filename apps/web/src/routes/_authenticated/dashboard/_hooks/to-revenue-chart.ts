import { buildAreaView, type TAreaChartView, type TDeltaDirection } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { X_LABEL_SLOTS } from "@web/routes/_authenticated/dashboard/_constants"
import { toDelta } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import {
	formatCalendarDay,
	formatCalendarDayLong,
	formatCompactRupiah,
	formatNumber,
	formatRupiah,
} from "@web/utils"

export type TRevenueHeadline = {
	label: string
	value: string
	deltaDirection: TDeltaDirection
	deltaLabel: string
	compare: string
}

export type TRevenueChart = {
	view: TAreaChartView
	total: TRevenueHeadline
	days: TRevenueHeadline[]
	isEmpty: boolean
}

export function toRevenueChart(dashboard: TDashboard, days: number): TRevenueChart {
	const labelEvery = Math.max(1, Math.ceil(days / X_LABEL_SLOTS))
	const previous = dashboard.previousDaily
	const totalDelta = toDelta(dashboard.totals.revenue, dashboard.previousTotals.revenue)

	const view = buildAreaView(
		dashboard.daily.map((day, index) => ({
			id: day.date,
			value: day.revenue,
			compareValue: previous[index]?.revenue ?? 0,
			label: formatCalendarDayLong(day.date),
			valueLabel: m.dashboard_chart_value({
				revenue: formatRupiah(day.revenue),
				orders: formatNumber(day.orders),
			}),
			axisLabel: formatCalendarDay(day.date),
		})),
		{ formatTick: formatCompactRupiah, labelEvery },
	)

	return {
		view,
		total: {
			label: m.dashboard_chart_title(),
			value: formatRupiah(dashboard.totals.revenue),
			deltaDirection: totalDelta.direction,
			deltaLabel: totalDelta.label,
			compare: m.dashboard_revenue_compare_total({
				amount: formatRupiah(dashboard.previousTotals.revenue),
				days,
			}),
		},
		days: dashboard.daily.map((day, index) => {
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
		isEmpty: dashboard.totals.orders === 0,
	}
}
