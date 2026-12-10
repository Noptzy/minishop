import type { TChartTip } from "@web/components/ui/charts/chart-tip"

export type TChartTone = "primary" | "muted" | "success" | "warning" | "danger"
export type TChartSegment = { id: string; value: number; tone: TChartTone; tip: TChartTip }

const TONE_FILL: Record<TChartTone, string> = {
	primary: "bg-chart-6",
	muted: "bg-chart-neutral",
	success: "bg-chart-7",
	warning: "bg-chart-8",
	danger: "bg-(--color-chart-negative)",
}

const TONE_STROKE: Record<TChartTone, string> = {
	primary: "stroke-chart-6",
	muted: "stroke-chart-neutral",
	success: "stroke-chart-7",
	warning: "stroke-chart-8",
	danger: "stroke-(--color-chart-negative)",
}

export function toneFill(tone: TChartTone): string {
	return TONE_FILL[tone]
}

export function toneStroke(tone: TChartTone): string {
	return TONE_STROKE[tone]
}
