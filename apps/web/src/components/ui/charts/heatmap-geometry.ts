export const HEAT_LEVELS = 5

export type THeatCell = { weekday: number; slot: number; orders: number }

export function heatLevel(value: number, max: number): number {
	if (value <= 0 || max <= 0) return 0
	return Math.max(1, Math.min(HEAT_LEVELS - 1, Math.ceil((value / max) * (HEAT_LEVELS - 1))))
}

export function maxOrders(cells: THeatCell[]): number {
	return cells.reduce((highest, cell) => Math.max(highest, cell.orders), 0)
}

export function peakCell(cells: THeatCell[]): THeatCell | null {
	let peak: THeatCell | null = null
	for (const cell of cells) {
		if (cell.orders > 0 && (peak === null || cell.orders > peak.orders)) peak = cell
	}
	return peak
}
