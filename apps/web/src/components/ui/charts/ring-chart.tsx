import { type TChartSegment, toneStroke } from "@web/components/ui/charts/chart-tone"
import { buildRings } from "@web/components/ui/charts/ring-geometry"
import type { ReactElement, ReactNode } from "react"

type TRingChartProps = {
	segments: TChartSegment[]
	label: string
	children?: ReactNode
}

const SIZE = 144
const STROKE = 12
const GAP = 6
const CENTER = SIZE / 2

export function RingChart(props: TRingChartProps): ReactElement {
	const rings = buildRings(props.segments, { size: SIZE, stroke: STROKE, gap: GAP })

	return (
		<div className="relative mx-auto size-36" role="img" aria-label={props.label}>
			<svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden>
				{rings.map((ring) => (
					<g key={ring.id}>
						<circle
							cx={CENTER}
							cy={CENTER}
							r={ring.radius}
							fill="none"
							strokeWidth={STROKE}
							className="stroke-background-tertiary-default"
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
			<div className="absolute inset-0 flex flex-col items-center justify-center text-center">
				{props.children}
			</div>
		</div>
	)
}
