import {
	heatLevel,
	type TDeltaDirection,
	type THeatmapColumn,
	type THeatmapRow,
} from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { HEATMAP_WEEKDAYS } from "@web/routes/_authenticated/dashboard/_constants"
import { toDelta } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import type { TDashboard, TDashboardDay } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCalendarDayLong, formatMonth, formatNumber, formatWeekday } from "@web/utils"

export type TOrderCalendar = {
	rows: THeatmapRow[]
	columns: THeatmapColumn[]
	totalLabel: string
	deltaDirection: TDeltaDirection
	deltaLabel: string
	peakLabel: string | null
	isEmpty: boolean
}

const DAYS_PER_WEEK = 7

export function isoWeekdayOf(calendarDay: string): number {
	const [year = 0, month = 1, day = 1] = calendarDay.split("-").map(Number)
	const sundayBased = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
	return ((sundayBased + 6) % DAYS_PER_WEEK) + 1
}

function lastOfWeek(
	days: TDashboardDay[],
	week: number,
	offset: number,
): TDashboardDay | undefined {
	return days[Math.min(days.length - 1, week * DAYS_PER_WEEK - offset + DAYS_PER_WEEK - 1)]
}

function monthLabels(days: TDashboardDay[], weeks: number, offset: number): string[] {
	return Array.from({ length: weeks }, (_, week) => {
		const day = week === 0 ? days[0] : lastOfWeek(days, week, offset)
		const before = week === 0 ? undefined : lastOfWeek(days, week - 1, offset)
		if (day === undefined) return ""
		const isNewMonth = before === undefined || before.date.slice(0, 7) !== day.date.slice(0, 7)
		return isNewMonth ? formatMonth(day.date) : ""
	})
}

export function toOrderCalendar(dashboard: TDashboard): TOrderCalendar {
	const days = dashboard.daily
	const delta = toDelta(dashboard.totals.orders, dashboard.previousTotals.orders)
	const totalLabel = m.dashboard_orders_count({ count: formatNumber(dashboard.totals.orders) })
	const first = days[0]
	if (first === undefined) {
		return {
			rows: [],
			columns: [],
			totalLabel,
			deltaDirection: delta.direction,
			deltaLabel: delta.label,
			peakLabel: null,
			isEmpty: true,
		}
	}

	const offset = isoWeekdayOf(first.date) - 1
	const weekCount = Math.ceil((days.length + offset) / DAYS_PER_WEEK)
	const peak = days.reduce<TDashboardDay | undefined>(
		(best, day) => (day.orders > (best?.orders ?? 0) ? day : best),
		undefined,
	)
	const busiest = peak?.orders ?? 0
	const labels = monthLabels(days, weekCount, offset)
	const columns = labels.map((label, week) => ({ id: String(week), label }))
	const lastIndex = days.length - 1

	return {
		columns,
		totalLabel,
		deltaDirection: delta.direction,
		deltaLabel: delta.label,
		peakLabel:
			peak === undefined
				? null
				: m.dashboard_calendar_peak({
						day: formatCalendarDayLong(peak.date),
						count: formatNumber(peak.orders),
					}),
		isEmpty: busiest === 0,
		rows: Array.from({ length: HEATMAP_WEEKDAYS }, (_, index) => ({
			id: String(index + 1),
			label: formatWeekday(index + 1, "short"),
			cells: columns.map((column) => {
				const dayIndex = Number(column.id) * DAYS_PER_WEEK + index - offset
				const day = days[dayIndex]
				const id = `${column.id}-${index + 1}`
				if (day === undefined) return { id, level: 0, label: "", isBlank: true }
				return {
					id,
					level: heatLevel(day.orders, busiest),
					isHighlighted: dayIndex === lastIndex,
					tip: {
						title: formatCalendarDayLong(day.date),
						value: m.dashboard_orders_count({ count: formatNumber(day.orders) }),
					},
					label: m.dashboard_calendar_cell({
						date: formatCalendarDayLong(day.date),
						count: formatNumber(day.orders),
					}),
				}
			}),
		})),
	}
}
