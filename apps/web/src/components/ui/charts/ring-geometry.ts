import type { TChartSegment, TChartTone } from "@web/components/ui/charts/chart-tone"

export type TRingOptions = { size: number; stroke: number; gap: number }

export type TRing = {
	id: string
	tone: TChartTone
	radius: number
	circumference: number
	dash: number
	fraction: number
}

export function buildRings(segments: TChartSegment[], options: TRingOptions): TRing[] {
	const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0)
	const outerRadius = options.size / 2 - options.stroke / 2

	return segments.map((segment, index) => {
		const radius = Math.max(0, outerRadius - index * (options.stroke + options.gap))
		const circumference = 2 * Math.PI * radius
		const fraction = total > 0 ? Math.min(1, Math.max(0, segment.value) / total) : 0

		return {
			id: segment.id,
			tone: segment.tone,
			radius,
			circumference,
			dash: circumference * fraction,
			fraction,
		}
	})
}
