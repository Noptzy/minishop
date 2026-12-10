import { categoryStroke } from "@web/components/ui/charts/chart-palette"
import type { TChartTip } from "@web/components/ui/charts/chart-tip"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { buildDonutSlices, DONUT_RADIUS } from "@web/components/ui/charts/donut-geometry"
import { useChartTooltip } from "@web/components/ui/charts/use-chart-tooltip"
import { cx } from "@web/utils/cx"
import type { ReactElement, ReactNode } from "react"

type TDonutChartProps = {
	values: number[]
	tips: TChartTip[]
	label: string
	center?: ReactNode
}

const VIEWBOX = 100
const CENTER = VIEWBOX / 2
const STROKE_WIDTH = 12

export function DonutChart(props: TDonutChartProps): ReactElement {
	const slices = buildDonutSlices(props.values)
	const tooltip = useChartTooltip()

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
					className="stroke-chart-track"
					strokeWidth={STROKE_WIDTH}
				/>
				{slices.map((slice) => (
					<circle
						key={slice.index}
						cx={CENTER}
						cy={CENTER}
						r={DONUT_RADIUS}
						fill="none"
						{...(props.tips[slice.index] ? tooltip.bind(props.tips[slice.index] as TChartTip) : {})}
						className={cx(
							"cursor-pointer transition-[stroke-width] duration-150 hover:[stroke-width:15px]",
							categoryStroke(slice.index),
						)}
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
			<ChartTooltip placed={tooltip.placed} />
		</div>
	)
}
