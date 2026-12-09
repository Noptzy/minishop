import { heatLevel, type THeatmapColumn, type THeatmapRow } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { HEATMAP_WEEKDAYS } from "@web/routes/_authenticated/dashboard/_constants"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCalendarDay, formatCalendarDayLong, formatNumber, formatWeekday } from "@web/utils"

export type TOrderCalendar = {
	rows: THeatmapRow[]
	columns: THeatmapColumn[]
	isEmpty: boolean
}

const DAYS_PER_WEEK = 7

export function isoWeekdayOf(calendarDay: string): number {
	const [year = 0, month = 1, day = 1] = calendarDay.split("-").map(Number)
	const sundayBased = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
	return ((sundayBased + 6) % DAYS_PER_WEEK) + 1
}

export function toOrderCalendar(dashboard: TDashboard): TOrderCalendar {
	const days = dashboard.daily
	const first = days[0]
	if (first === undefined) return { rows: [], columns: [], isEmpty: true }

	const offset = isoWeekdayOf(first.date) - 1
	const weekCount = Math.ceil((days.length + offset) / DAYS_PER_WEEK)
	const busiest = days.reduce((highest, day) => Math.max(highest, day.orders), 0)
	const columns = Array.from({ length: weekCount }, (_, week) => {
		const firstDay = days[week * DAYS_PER_WEEK - offset] ?? days[0]
		const isMonthStart = week === 0 || firstDay?.date.slice(8) <= "07"
		return {
			id: String(week),
			label: isMonthStart && firstDay !== undefined ? formatCalendarDay(firstDay.date) : "",
		}
	})

	return {
		columns,
		isEmpty: busiest === 0,
		rows: Array.from({ length: HEATMAP_WEEKDAYS }, (_, index) => ({
			id: String(index + 1),
			label: formatWeekday(index + 1, "short"),
			cells: columns.map((column) => {
				const day = days[Number(column.id) * DAYS_PER_WEEK + index - offset]
				const id = `${column.id}-${index + 1}`
				if (day === undefined) return { id, level: 0, label: "", isBlank: true }
				return {
					id,
					level: heatLevel(day.orders, busiest),
					label: m.dashboard_calendar_cell({
						date: formatCalendarDayLong(day.date),
						count: formatNumber(day.orders),
					}),
				}
			}),
		})),
	}
}
