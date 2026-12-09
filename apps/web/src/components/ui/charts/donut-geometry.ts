export type TDonutSlice = {
	index: number
	fraction: number
	dashArray: string
	dashOffset: number
}

export const DONUT_RADIUS = 40
const GAP = 1.5
const DECIMALS = 100

const CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

function round(value: number): number {
	return Math.round(value * DECIMALS) / DECIMALS
}

export function buildDonutSlices(values: number[]): TDonutSlice[] {
	const safe = values.map((value) => (Number.isFinite(value) && value > 0 ? value : 0))
	const total = safe.reduce((sum, value) => sum + value, 0)
	if (total === 0) return []

	const visibleCount = safe.filter((value) => value > 0).length
	const gap = visibleCount > 1 ? GAP : 0
	let consumed = 0

	return safe.flatMap((value, index) => {
		if (value === 0) return []
		const fraction = value / total
		const length = Math.max(0, fraction * CIRCUMFERENCE - gap)
		const slice = {
			index,
			fraction,
			dashArray: `${round(length)} ${round(CIRCUMFERENCE - length)}`,
			dashOffset: round(-consumed),
		}
		consumed += fraction * CIRCUMFERENCE
		return [slice]
	})
}
