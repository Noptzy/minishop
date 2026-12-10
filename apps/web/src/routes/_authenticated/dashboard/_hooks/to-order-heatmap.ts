import {
	heatLevel,
	maxOrders,
	peakCell,
	type THeatmapColumn,
	type THeatmapRow,
} from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import {
	HEATMAP_SLOTS,
	HEATMAP_WEEKDAYS,
	HOURS_PER_DAY,
	HOURS_PER_SLOT,
} from "@web/routes/_authenticated/dashboard/_constants"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatWeekday } from "@web/utils"

export type TOrderHeatmap = {
	rows: THeatmapRow[]
	columns: THeatmapColumn[]
	peakLabel: string | null
	headline: string | null
	peakSlotLabel: string | null
	peakCaption: string | null
	isEmpty: boolean
}

const DAYPARTS = [
	() => m.dashboard_daypart_0(),
	() => m.dashboard_daypart_1(),
	() => m.dashboard_daypart_2(),
	() => m.dashboard_daypart_3(),
	() => m.dashboard_daypart_4(),
	() => m.dashboard_daypart_5(),
] as const

export function daypartLabel(slot: number): string {
	return DAYPARTS[slot]?.() ?? ""
}

const HOUR_DIGITS = 2

function hourLabel(hour: number): string {
	return String(hour).padStart(HOUR_DIGITS, "0")
}

export function slotLabel(slot: number): string {
	const start = slot * HOURS_PER_SLOT
	return `${hourLabel(start)}.00–${hourLabel(Math.min(start + HOURS_PER_SLOT, HOURS_PER_DAY))}.00`
}

export function toOrderHeatmap(dashboard: TDashboard): TOrderHeatmap {
	const cells = dashboard.heatmap
	const highest = maxOrders(cells)
	const slots = Array.from({ length: HEATMAP_SLOTS }, (_, slot) => slot)
	const peak = peakCell(cells)

	return {
		columns: slots.map((slot) => ({
			id: String(slot),
			label: slotLabel(slot).slice(0, HOUR_DIGITS),
		})),
		rows: Array.from({ length: HEATMAP_WEEKDAYS }, (_, index) => {
			const weekday = index + 1
			return {
				id: String(weekday),
				label: formatWeekday(weekday, "short"),
				cells: slots.map((slot) => {
					const orders =
						cells.find((cell) => cell.weekday === weekday && cell.slot === slot)?.orders ?? 0
					return {
						id: `${weekday}-${slot}`,
						level: heatLevel(orders, highest),
						label: m.dashboard_heatmap_cell({
							day: formatWeekday(weekday, "long"),
							slot: slotLabel(slot),
							count: formatNumber(orders),
						}),
						tip: {
							title: m.dashboard_heatmap_tip_title({
								day: formatWeekday(weekday, "long"),
								slot: slotLabel(slot),
							}),
							value: m.dashboard_orders_count({ count: formatNumber(orders) }),
						},
					}
				}),
			}
		}),
		peakLabel:
			peak === null
				? null
				: m.dashboard_heatmap_peak({
						day: formatWeekday(peak.weekday, "long"),
						slot: slotLabel(peak.slot),
						count: formatNumber(peak.orders),
					}),
		headline:
			peak === null
				? null
				: m.dashboard_heatmap_headline({
						day: formatWeekday(peak.weekday, "long"),
						part: daypartLabel(peak.slot),
					}),
		peakSlotLabel: peak === null ? null : slotLabel(peak.slot),
		peakCaption:
			peak === null ? null : m.dashboard_heatmap_caption({ count: formatNumber(peak.orders) }),
		isEmpty: highest === 0,
	}
}
