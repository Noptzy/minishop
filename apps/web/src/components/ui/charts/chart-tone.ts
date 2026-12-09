export type TChartTone = "primary" | "muted" | "danger"
export type TChartSegment = { id: string; value: number; tone: TChartTone }

const TONE_FILL: Record<TChartTone, string> = {
	primary: "bg-accent-600",
	muted: "bg-accent-300",
	danger: "bg-text-error-primary",
}

const TONE_STROKE: Record<TChartTone, string> = {
	primary: "stroke-accent-600",
	muted: "stroke-accent-300",
	danger: "stroke-text-error-primary",
}

export function toneFill(tone: TChartTone): string {
	return TONE_FILL[tone]
}

export function toneStroke(tone: TChartTone): string {
	return TONE_STROKE[tone]
}
