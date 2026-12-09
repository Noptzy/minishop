import { indexFromRatio } from "@web/components/ui/charts/area-geometry"
import type { TAreaChartView } from "@web/components/ui/charts/area-view"
import { cx } from "@web/utils/cx"
import { type PointerEvent, type ReactElement, useId, useState } from "react"

type TAreaChartProps = {
	view: TAreaChartView
	label: string
}

const FULL_PERCENT = 100
const TOOLTIP_FLIP_AT = 70
const LABEL_EDGE_AT = 96

export function AreaChart(props: TAreaChartProps): ReactElement {
	const gradientId = useId()
	const [activeIndex, setActiveIndex] = useState<number | null>(null)
	const active = activeIndex === null ? undefined : props.view.points[activeIndex]

	const track = (event: PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect()
		setActiveIndex(indexFromRatio((event.clientX - box.left) / box.width, props.view.points.length))
	}

	return (
		<div className="flex gap-3">
			<div className="relative h-60 w-16 shrink-0" aria-hidden>
				{props.view.ticks.map((tick) => (
					<span
						key={tick.id}
						className="absolute end-0 -translate-y-1/2 whitespace-nowrap text-caption-1-regular tabular-nums text-text-tertiary"
						style={{ top: `${tick.yPercent}%` }}
					>
						{tick.label}
					</span>
				))}
			</div>
			<div className="min-w-0 flex-1">
				<div
					className="relative h-60"
					role="presentation"
					onPointerMove={track}
					onPointerLeave={() => setActiveIndex(null)}
				>
					<svg
						viewBox={`0 0 ${props.view.width} ${props.view.height}`}
						preserveAspectRatio="none"
						className="size-full overflow-visible"
						role="img"
						aria-label={props.label}
					>
						<defs>
							<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
								<stop
									offset="0%"
									style={{ stopColor: "var(--color-accent-600)", stopOpacity: 0.22 }}
								/>
								<stop
									offset="100%"
									style={{ stopColor: "var(--color-accent-600)", stopOpacity: 0 }}
								/>
							</linearGradient>
						</defs>
						{props.view.ticks.map((tick) => (
							<line
								key={tick.id}
								x1="0"
								x2={props.view.width}
								y1={(tick.yPercent / FULL_PERCENT) * props.view.height}
								y2={(tick.yPercent / FULL_PERCENT) * props.view.height}
								className="stroke-separator-border"
								strokeWidth="1"
								vectorEffect="non-scaling-stroke"
							/>
						))}
						<path d={props.view.areaPath} fill={`url(#${gradientId})`} />
						<path
							d={props.view.linePath}
							fill="none"
							className="stroke-accent-600"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							vectorEffect="non-scaling-stroke"
						/>
					</svg>
					{active && (
						<>
							<span
								aria-hidden
								className="pointer-events-none absolute inset-y-0 w-px bg-border-button-default"
								style={{ left: `${active.xPercent}%` }}
							/>
							<span
								aria-hidden
								className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-600 bg-background-primary-default"
								style={{ left: `${active.xPercent}%`, top: `${active.yPercent}%` }}
							/>
							<div
								className={cx(
									"pointer-events-none absolute top-2 z-10 flex min-w-32 flex-col gap-0.5 rounded-lg border border-border-button-default bg-background-primary-default px-3 py-2 shadow-sm",
									active.xPercent > TOOLTIP_FLIP_AT ? "-translate-x-full" : "translate-x-2",
								)}
								style={{ left: `${active.xPercent}%` }}
							>
								<span className="text-caption-1-regular text-text-tertiary">{active.label}</span>
								<span className="text-body-medium tabular-nums text-text-primary">
									{active.valueLabel}
								</span>
							</div>
						</>
					)}
				</div>
				<div className="relative mt-2 h-4" aria-hidden>
					{props.view.xLabels.map((item) => (
						<span
							key={item.id}
							className={cx(
								"absolute whitespace-nowrap text-caption-1-regular text-text-tertiary",
								item.xPercent >= LABEL_EDGE_AT ? "-translate-x-full" : "-translate-x-1/2",
							)}
							style={{ left: `${item.xPercent}%` }}
						>
							{item.label}
						</span>
					))}
				</div>
				<table className="sr-only">
					<caption>{props.label}</caption>
					<tbody>
						{props.view.points.map((point) => (
							<tr key={point.id}>
								<th scope="row">{point.label}</th>
								<td>{point.valueLabel}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
