import { type TChartSegment, toneStroke } from "@web/components/ui/charts/chart-tone"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { buildRings } from "@web/components/ui/charts/ring-geometry"
import { useChartTooltip } from "@web/components/ui/charts/use-chart-tooltip"
import { cx } from "@web/utils/cx"
import type { ReactElement, ReactNode } from "react"

type TRingChartProps = {
	segments: TChartSegment[]
	label: string
	children?: ReactNode
	className?: string
}

const SIZE = 120
const STROKE = 11
const GAP = 5
const CENTER = SIZE / 2

export function RingChart(props: TRingChartProps): ReactElement {
	const rings = buildRings(props.segments, { size: SIZE, stroke: STROKE, gap: GAP })
	const tooltip = useChartTooltip()

	return (
		<div
			className={cx("relative size-36 shrink-0", props.className)}
			role="img"
			aria-label={props.label}
		>
			<svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden>
				{rings.map((ring, index) => (
					<g
						key={ring.id}
						className="cursor-pointer"
						{...(props.segments[index] ? tooltip.bind(props.segments[index].tip) : {})}
					>
						<circle
							cx={CENTER}
							cy={CENTER}
							r={ring.radius}
							fill="none"
							strokeWidth={STROKE}
							className="stroke-chart-track"
						/>
						{ring.dash > 0 && (
							<circle
								cx={CENTER}
								cy={CENTER}
								r={ring.radius}
								fill="none"
								strokeWidth={STROKE}
								strokeLinecap="round"
								strokeDasharray={`${ring.dash} ${ring.circumference}`}
								className={toneStroke(ring.tone)}
							/>
						)}
					</g>
				))}
			</svg>
			{props.children && (
				<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
					{props.children}
				</div>
			)}
			<ChartTooltip placed={tooltip.placed} />
		</div>
	)
}
