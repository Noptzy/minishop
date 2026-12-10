export const SERIES_STROKE = [
	"stroke-accent-600",
	"stroke-accent-400",
	"stroke-accent-200",
	"stroke-neutral-500",
	"stroke-neutral-300",
] as const

export const SERIES_FILL = [
	"bg-accent-600",
	"bg-accent-400",
	"bg-accent-200",
	"bg-neutral-500",
	"bg-neutral-300",
] as const

export function seriesStroke(index: number): string {
	return SERIES_STROKE[index % SERIES_STROKE.length] ?? SERIES_STROKE[0]
}

export function seriesFill(index: number): string {
	return SERIES_FILL[index % SERIES_FILL.length] ?? SERIES_FILL[0]
}
