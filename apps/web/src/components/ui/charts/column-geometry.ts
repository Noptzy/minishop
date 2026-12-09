export type TColumnInput = { id: string; value: number }

export type TColumn = { id: string; value: number; heightPercent: number; isTallest: boolean }

const MIN_VISIBLE_HEIGHT = 4
const FULL_HEIGHT = 100

export function buildColumns(items: TColumnInput[]): TColumn[] {
	const tallest = items.reduce((highest, item) => Math.max(highest, item.value), 0)
	const firstTallestId = items.find((item) => item.value === tallest && tallest > 0)?.id

	return items.map((item) => ({
		id: item.id,
		value: item.value,
		heightPercent:
			item.value > 0 ? Math.max(MIN_VISIBLE_HEIGHT, (item.value / tallest) * FULL_HEIGHT) : 0,
		isTallest: item.id === firstTallestId,
	}))
}
