import { buildAreaView, type TAreaChartView } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { X_LABEL_SLOTS } from "@web/routes/_authenticated/dashboard/_constants"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import {
	formatCalendarDay,
	formatCalendarDayLong,
	formatCompactRupiah,
	formatNumber,
	formatRupiah,
} from "@web/utils"

export type TRevenueChart = {
	view: TAreaChartView
	totalLabel: string
	isEmpty: boolean
}

export function toRevenueChart(dashboard: TDashboard, days: number): TRevenueChart {
	const labelEvery = Math.max(1, Math.ceil(days / X_LABEL_SLOTS))

	const view = buildAreaView(
		dashboard.daily.map((day) => ({
			id: day.date,
			value: day.revenue,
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
		totalLabel: m.dashboard_revenue_total({
			amount: formatRupiah(dashboard.totals.revenue),
			days,
		}),
		isEmpty: dashboard.totals.orders === 0,
	}
}
