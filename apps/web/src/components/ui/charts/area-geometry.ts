import { niceScale } from "@web/components/ui/charts/chart-math"

export type TChartSize = { width: number; height: number }
export type TAreaPoint = { x: number; y: number }
export type TAreaTick = { value: number; y: number }

export type TAreaGeometry = {
	ceiling: number
	points: TAreaPoint[]
	linePath: string
	areaPath: string
	comparePath: string
	ticks: TAreaTick[]
}

const TICK_STEPS = 3
const DECIMALS = 100
const MONOTONE_LIMIT = 9

function round(value: number): number {
	return Math.round(value * DECIMALS) / DECIMALS
}

function tangents(points: TAreaPoint[]): number[] {
	const slopes = points.slice(1).map((point, index) => {
		const previous = points[index] ?? point
		const run = point.x - previous.x
		return run === 0 ? 0 : (point.y - previous.y) / run
	})
	const result = points.map((_, index) => {
		if (index === 0) return slopes[0] ?? 0
		if (index === points.length - 1) return slopes[index - 1] ?? 0
		const before = slopes[index - 1] ?? 0
		const after = slopes[index] ?? 0
		return before * after <= 0 ? 0 : (before + after) / 2
	})

	slopes.forEach((slope, index) => {
		if (slope === 0) {
			result[index] = 0
			result[index + 1] = 0
			return
		}
		const a = (result[index] ?? 0) / slope
		const b = (result[index + 1] ?? 0) / slope
		const magnitude = a * a + b * b
		if (magnitude > MONOTONE_LIMIT) {
			const scale = 3 / Math.sqrt(magnitude)
			result[index] = scale * a * slope
			result[index + 1] = scale * b * slope
		}
	})

	return result
}

function curveBetween(
	from: TAreaPoint,
	to: TAreaPoint,
	fromSlope: number,
	toSlope: number,
): string {
	const third = (to.x - from.x) / 3
	const c1 = `${round(from.x + third)} ${round(from.y + fromSlope * third)}`
	const c2 = `${round(to.x - third)} ${round(to.y - toSlope * third)}`
	return `C${c1} ${c2} ${round(to.x)} ${round(to.y)}`
}

function buildTicks(scale: { step: number }, height: number): TAreaTick[] {
	return Array.from({ length: TICK_STEPS + 1 }, (_, index) => ({
		value: scale.step * index,
		y: round(height - (height * index) / TICK_STEPS),
	}))
}

function buildPoints(values: number[], size: TChartSize, ceiling: number): TAreaPoint[] {
	const lastIndex = values.length - 1

	return values.map((value, index) => ({
		x: round(lastIndex === 0 ? size.width / 2 : (index * size.width) / lastIndex),
		y: round(size.height - (Math.max(0, value) / ceiling) * size.height),
	}))
}

function buildLine(points: TAreaPoint[], size: TChartSize): string {
	const [first] = points
	if (first === undefined) return ""
	if (points.length === 1) return `M0 ${first.y} L${size.width} ${first.y}`

	const slopes = tangents(points)
	const segments = points
		.slice(1)
		.map((point, index) =>
			curveBetween(points[index] ?? first, point, slopes[index] ?? 0, slopes[index + 1] ?? 0),
		)
	return `M${first.x} ${first.y} ${segments.join(" ")}`
}

function toFinite(values: number[]): number[] {
	return values.map((value) => (Number.isFinite(value) ? value : 0))
}

export function buildAreaGeometry(
	values: number[],
	size: TChartSize,
	compare: number[] = [],
): TAreaGeometry {
	const finite = toFinite(values)
	const finiteCompare = toFinite(compare)
	const scale = niceScale(Math.max(0, ...finite, ...finiteCompare), TICK_STEPS)
	const ceiling = scale.ceiling
	const points = buildPoints(finite, size, ceiling)
	const linePath = buildLine(points, size)
	const comparePath =
		finiteCompare.length === 0 ? "" : buildLine(buildPoints(finiteCompare, size, ceiling), size)
	const last = points.at(-1)
	const first = points[0]
	const baseline = `L${points.length === 1 ? size.width : last?.x} ${size.height} L${points.length === 1 ? 0 : first?.x} ${size.height} Z`

	return {
		ceiling,
		points,
		linePath,
		areaPath: linePath === "" ? "" : `${linePath} ${baseline}`,
		comparePath,
		ticks: buildTicks(scale, size.height),
	}
}

export function indexFromRatio(ratio: number, count: number): number {
	if (count <= 1) return 0
	const clamped = Math.min(1, Math.max(0, Number.isFinite(ratio) ? ratio : 0))
	return Math.round(clamped * (count - 1))
}
