const CATEGORY_FILL = [
	"bg-chart-6",
	"bg-chart-3",
	"bg-chart-1",
	"bg-chart-8",
	"bg-chart-5",
	"bg-chart-7",
	"bg-chart-4",
	"bg-chart-9",
] as const

const CATEGORY_STROKE = [
	"stroke-chart-6",
	"stroke-chart-3",
	"stroke-chart-1",
	"stroke-chart-8",
	"stroke-chart-5",
	"stroke-chart-7",
	"stroke-chart-4",
	"stroke-chart-9",
] as const

const CATEGORY_TINT = [
	"bg-chart-6/22",
	"bg-chart-3/22",
	"bg-chart-1/22",
	"bg-chart-8/22",
	"bg-chart-5/22",
	"bg-chart-7/22",
	"bg-chart-4/22",
	"bg-chart-9/22",
] as const

const CATEGORY_BAND = [
	"fill-chart-6/35",
	"fill-chart-3/35",
	"fill-chart-1/35",
	"fill-chart-8/35",
	"fill-chart-5/35",
	"fill-chart-7/35",
	"fill-chart-4/35",
	"fill-chart-9/35",
] as const

export const NEUTRAL_TONE = -1

function pick(items: readonly string[], index: number, neutral: string): string {
	if (index < 0 || !Number.isInteger(index)) return neutral
	return items[index % items.length] ?? neutral
}

export function categoryFill(index: number): string {
	return pick(CATEGORY_FILL, index, "bg-chart-neutral")
}

export function categoryStroke(index: number): string {
	return pick(CATEGORY_STROKE, index, "stroke-chart-neutral")
}

export function categoryTint(index: number): string {
	return pick(CATEGORY_TINT, index, "bg-chart-neutral/30")
}

export function categoryBand(index: number): string {
	return pick(CATEGORY_BAND, index, "fill-chart-neutral/45")
}
