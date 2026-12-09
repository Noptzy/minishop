import { seriesStroke } from "@web/components/ui/charts/chart-palette"
import { buildDonutSlices, DONUT_RADIUS } from "@web/components/ui/charts/donut-geometry"
import type { ReactElement, ReactNode } from "react"

type TDonutChartProps = {
	values: number[]
	label: string
	center?: ReactNode
}

const VIEWBOX = 100
const CENTER = VIEWBOX / 2
const STROKE_WIDTH = 14

export function DonutChart(props: TDonutChartProps): ReactElement {
	const slices = buildDonutSlices(props.values)

	return (
		<div className="relative mx-auto size-44">
			<svg
				viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
				className="size-full -rotate-90"
				role="img"
				aria-label={props.label}
			>
				<circle
					cx={CENTER}
					cy={CENTER}
					r={DONUT_RADIUS}
					fill="none"
					className="stroke-background-tertiary-default"
					strokeWidth={STROKE_WIDTH}
				/>
				{slices.map((slice) => (
					<circle
						key={slice.index}
						cx={CENTER}
						cy={CENTER}
						r={DONUT_RADIUS}
						fill="none"
						className={seriesStroke(slice.index)}
						strokeWidth={STROKE_WIDTH}
						strokeDasharray={slice.dashArray}
						strokeDashoffset={slice.dashOffset}
					/>
				))}
			</svg>
			{props.center && (
				<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
					{props.center}
				</div>
			)}
		</div>
	)
}
