const LOCALE = "id-ID"
const TIME_ZONE = "Asia/Jakarta"
const SHORT_ID_LENGTH = 8

const rupiahFormat = new Intl.NumberFormat(LOCALE, {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0,
})

const numberFormat = new Intl.NumberFormat(LOCALE)

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: TIME_ZONE,
})

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
	dateStyle: "medium",
	timeZone: TIME_ZONE,
})

export function formatRupiah(amount: number): string {
	return rupiahFormat.format(amount)
}

export function formatNumber(value: number): string {
	return numberFormat.format(value)
}

export function formatDateTime(isoDate: string | null | undefined): string {
	if (!isoDate) return ""
	return dateTimeFormat.format(new Date(isoDate))
}

export function formatDate(isoDate: string | null | undefined): string {
	if (!isoDate) return ""
	return dateFormat.format(new Date(isoDate))
}

export function shortId(id: string): string {
	return id.slice(-SHORT_ID_LENGTH).toUpperCase()
}

const percentFormat = new Intl.NumberFormat(LOCALE, {
	maximumFractionDigits: 1,
	signDisplay: "exceptZero",
})

const compactRupiahFormat = new Intl.NumberFormat(LOCALE, {
	notation: "compact",
	maximumFractionDigits: 1,
})

const shortDateFormat = new Intl.DateTimeFormat(LOCALE, {
	day: "numeric",
	month: "short",
	timeZone: TIME_ZONE,
})

const longDateFormat = new Intl.DateTimeFormat(LOCALE, {
	weekday: "short",
	day: "numeric",
	month: "short",
	timeZone: TIME_ZONE,
})

const CALENDAR_DAY_NOON = "T12:00:00+07:00"

export function formatPercent(value: number): string {
	return `${percentFormat.format(value)}%`
}

export function formatCompactRupiah(amount: number): string {
	return `Rp ${compactRupiahFormat.format(amount)}`
}

export function formatCalendarDay(calendarDay: string): string {
	return shortDateFormat.format(new Date(`${calendarDay}${CALENDAR_DAY_NOON}`))
}

export function formatCalendarDayLong(calendarDay: string): string {
	return longDateFormat.format(new Date(`${calendarDay}${CALENDAR_DAY_NOON}`))
}

const ratingFormat = new Intl.NumberFormat(LOCALE, {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
})

const compactFormat = new Intl.NumberFormat(LOCALE, {
	notation: "compact",
	maximumFractionDigits: 1,
})

export function formatRating(value: number): string {
	return ratingFormat.format(value)
}

export function formatCompact(value: number): string {
	return compactFormat.format(value)
}

const fullDateFormat = new Intl.DateTimeFormat(LOCALE, {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: TIME_ZONE,
})

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
	timeZone: TIME_ZONE,
})

const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: "short", timeZone: TIME_ZONE })

const calendarDayFormat = new Intl.DateTimeFormat("en-CA", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	timeZone: TIME_ZONE,
})

export function formatFullDate(date: Date): string {
	return Number.isNaN(date.getTime()) ? "" : fullDateFormat.format(date)
}

export function formatTime(isoDate: string | null | undefined): string {
	if (!isoDate) return ""
	const date = new Date(isoDate)
	return Number.isNaN(date.getTime()) ? "" : timeFormat.format(date)
}

export function formatMonth(calendarDay: string): string {
	return monthFormat.format(new Date(`${calendarDay}${CALENDAR_DAY_NOON}`))
}

export function calendarDayOf(date: Date): string {
	return Number.isNaN(date.getTime()) ? "" : calendarDayFormat.format(date)
}

const REFERENCE_MONDAY_UTC = Date.UTC(2026, 11, 7)
const MS_PER_DAY = 24 * 60 * 60 * 1000

export function formatWeekday(isoWeekday: number, style: "short" | "long"): string {
	const date = new Date(REFERENCE_MONDAY_UTC + (isoWeekday - 1) * MS_PER_DAY)
	return new Intl.DateTimeFormat(LOCALE, { weekday: style, timeZone: "UTC" }).format(date)
}
