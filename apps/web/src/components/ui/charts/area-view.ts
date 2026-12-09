import { buildAreaGeometry, type TChartSize } from "@web/components/ui/charts/area-geometry"

export const AREA_CHART_SIZE: TChartSize = { width: 640, height: 240 }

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
	width: number
	height: number
	points: TAreaChartPoint[]
	ticks: { id: string; label: string; yPercent: number }[]
	xLabels: { id: string; label: string; xPercent: number }[]
}

type TAreaInput = {
	id: string
	value: number
	label: string
	valueLabel: string
	axisLabel: string
}

type TAreaFormat = {
	formatTick: (value: number) => string
	labelEvery: number
}

function percentOf(value: number, total: number): number {
	return total === 0 ? 0 : (value / total) * 100
}

export function buildAreaView(inputs: TAreaInput[], format: TAreaFormat): TAreaChartView {
	const size = AREA_CHART_SIZE
	const geometry = buildAreaGeometry(
		inputs.map((input) => input.value),
		size,
	)

	const points = geometry.points.map((point, index) => ({
		id: inputs[index]?.id ?? String(index),
		xPercent: percentOf(point.x, size.width),
		yPercent: percentOf(point.y, size.height),
		label: inputs[index]?.label ?? "",
		valueLabel: inputs[index]?.valueLabel ?? "",
	}))

	const lastIndex = inputs.length - 1

	return {
		linePath: geometry.linePath,
		areaPath: geometry.areaPath,
		width: size.width,
		height: size.height,
		points,
		ticks: geometry.ticks.map((tick) => ({
			id: String(tick.value),
			label: format.formatTick(tick.value),
			yPercent: percentOf(tick.y, size.height),
		})),
		xLabels: points
			.map((point, index) => ({ point, index }))
			.filter(({ index }) => (lastIndex - index) % format.labelEvery === 0)
			.map(({ point, index }) => ({
				id: point.id,
				label: inputs[index]?.axisLabel ?? "",
				xPercent: point.xPercent,
			})),
	}
}
