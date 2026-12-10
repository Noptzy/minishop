import { m } from "@web/libs/paraglide"
import { calendarDayOf, formatDate, formatDateTime, formatTime } from "@web/utils"

const MS_PER_DAY = 24 * 60 * 60 * 1000

export type TRelativeStyle = "long" | "short"

export function relativeDayTime(isoDate: string, now: Date, style: TRelativeStyle): string {
	const date = new Date(isoDate)
	if (Number.isNaN(date.getTime())) return ""

	const day = calendarDayOf(date)
	const time = formatTime(isoDate)

	if (day === calendarDayOf(now)) {
		return style === "long" ? m.dashboard_time_today({ time }) : time
	}
	if (day === calendarDayOf(new Date(now.getTime() - MS_PER_DAY))) {
		return style === "long"
			? m.dashboard_time_yesterday({ time })
			: m.dashboard_time_yesterday_short()
	}
	return style === "long" ? formatDateTime(isoDate) : formatDate(isoDate)
}
