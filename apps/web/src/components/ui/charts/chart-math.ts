const STEP_FACTORS = [1, 1.5, 2, 2.5, 5, 10]
const PERCENT_TOTAL = 100
const DELTA_DECIMALS = 10

export type TNiceScale = { step: number; ceiling: number }

export function niceScale(max: number, steps: number): TNiceScale {
	if (!Number.isFinite(max) || max <= 0 || steps < 1)
		return { step: 1, ceiling: Math.max(1, steps) }
	const raw = max / steps
	const magnitude = 10 ** Math.floor(Math.log10(raw))
	const factor =
		STEP_FACTORS.find((candidate) => candidate * magnitude >= raw) ?? STEP_FACTORS.length
	const step = factor * magnitude
	return { step, ceiling: step * steps }
}

export function toPercentages(values: number[]): number[] {
	const safe = values.map((value) => (Number.isFinite(value) && value > 0 ? value : 0))
	const total = safe.reduce((sum, value) => sum + value, 0)
	if (total === 0) return safe.map(() => 0)

	const exact = safe.map((value) => (value / total) * PERCENT_TOTAL)
	const floors = exact.map(Math.floor)
	const missing = PERCENT_TOTAL - floors.reduce((sum, value) => sum + value, 0)
	const byRemainder = exact
		.map((value, index) => ({ index, remainder: value - Math.floor(value) }))
		.sort((a, b) => b.remainder - a.remainder || a.index - b.index)

	for (const { index } of byRemainder.slice(0, missing)) floors[index] = (floors[index] ?? 0) + 1

	return floors
}

export function percentChange(current: number, previous: number): number | null {
	if (previous === 0) return current === 0 ? 0 : null
	return Math.round(((current - previous) / previous) * 100 * DELTA_DECIMALS) / DELTA_DECIMALS
}

export function fractionOf(value: number, max: number): number {
	if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value <= 0) return 0
	return Math.min(1, value / max)
}
