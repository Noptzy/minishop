import { buildAreaGeometry, type TChartSize } from "@web/components/ui/charts/area-geometry"

export const AREA_CHART_SIZE: TChartSize = { width: 1000, height: 300 }

export type TAreaChartPoint = {
	id: string
	xPercent: number
	yPercent: number
	label: string
	valueLabel: string
}

export type TAreaChartView = {
	linePath: string
	areaPath: string
	comparePath: string
	width: number
	height: number
	points: TAreaChartPoint[]
	ticks: { id: string; label: string; yPercent: number }[]
	xLabels: {
		id: string
		label: string
		xPercent: number
		align: TLabelAlign
		isMinor: boolean
	}[]
}

type TAreaInput = {
	id: string
	value: number
	compareValue?: number
	label: string
	valueLabel: string
	axisLabel: string
}

type TAreaFormat = {
	formatTick: (value: number) => string
	labelEvery: number
}

const LABEL_EDGE_START = 4
const LABEL_EDGE_END = 96

export type TLabelAlign = "start" | "center" | "end"

export function alignOf(xPercent: number): TLabelAlign {
	if (xPercent <= LABEL_EDGE_START) return "start"
	if (xPercent >= LABEL_EDGE_END) return "end"
	return "center"
}

function percentOf(value: number, total: number): number {
	return total === 0 ? 0 : (value / total) * 100
}

export function buildAreaView(inputs: TAreaInput[], format: TAreaFormat): TAreaChartView {
	const size = AREA_CHART_SIZE
	const hasCompare = inputs.some((input) => input.compareValue !== undefined)
	const geometry = buildAreaGeometry(
		inputs.map((input) => input.value),
		size,
		hasCompare ? inputs.map((input) => input.compareValue ?? 0) : [],
	)

	const points = geometry.points.map((point, index) => ({
		id: inputs[index]?.id ?? String(index),
		xPercent: percentOf(point.x, size.width),
		yPercent: percentOf(point.y, size.height),
		label: inputs[index]?.label ?? "",
		valueLabel: inputs[index]?.valueLabel ?? "",
	}))

	const lastIndex = inputs.length - 1
	const every = Math.max(1, Math.floor(format.labelEvery))
	const labelled = points
		.map((point, index) => ({ point, index }))
		.filter(({ index }) => (lastIndex - index) % every === 0)

	return {
		linePath: geometry.linePath,
		areaPath: geometry.areaPath,
		comparePath: geometry.comparePath,
		width: size.width,
		height: size.height,
		points,
		ticks: geometry.ticks.map((tick) => ({
			id: String(tick.value),
			label: format.formatTick(tick.value),
			yPercent: percentOf(tick.y, size.height),
		})),
		xLabels: labelled.map(({ point, index }, order) => ({
			id: point.id,
			label: inputs[index]?.axisLabel ?? "",
			xPercent: point.xPercent,
			align: alignOf(point.xPercent),
			isMinor: (labelled.length - 1 - order) % 2 === 1,
		})),
	}
}
