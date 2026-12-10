import { indexFromRatio } from "@web/components/ui/charts/area-geometry"
import type { TAreaChartView, TLabelAlign } from "@web/components/ui/charts/area-view"
import { cx } from "@web/utils/cx"
import { type PointerEvent, type ReactElement, useId } from "react"

type TAreaChartProps = {
	view: TAreaChartView
	label: string
	activeIndex: number | null
	onActiveChange: (index: number | null) => void
}

const ALIGN_SHIFT: Record<TLabelAlign, string> = {
	start: "translate-x-0",
	center: "-translate-x-1/2",
	end: "-translate-x-full",
}

export function AreaChart(props: TAreaChartProps): ReactElement {
	const gradientId = useId()
	const active = props.activeIndex === null ? undefined : props.view.points[props.activeIndex]

	const track = (event: PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect()
		props.onActiveChange(
			indexFromRatio((event.clientX - box.left) / box.width, props.view.points.length),
		)
	}

	return (
		<div className="flex min-h-60 flex-1 gap-2">
			<div className="relative w-16 shrink-0" aria-hidden>
				{props.view.ticks.map((tick) => (
					<span
						key={tick.id}
						className="absolute end-0 -translate-y-1/2 whitespace-nowrap text-caption-1-regular tabular-nums text-text-secondary"
						style={{ top: `${tick.yPercent}%` }}
					>
						{tick.label}
					</span>
				))}
			</div>
			<div className="flex min-w-0 flex-1 flex-col">
				<div
					className="relative min-h-0 flex-1 cursor-crosshair touch-pan-y"
					role="presentation"
					onPointerMove={track}
					onPointerLeave={() => props.onActiveChange(null)}
				>
					{props.view.ticks.map((tick) => (
						<div
							key={tick.id}
							aria-hidden
							className="absolute inset-x-0 border-t border-dashed border-separator-border"
							style={{ top: `${tick.yPercent}%` }}
						/>
					))}
					<svg
						viewBox={`0 0 ${props.view.width} ${props.view.height}`}
						preserveAspectRatio="none"
						className="absolute inset-0 size-full overflow-visible"
						role="img"
						aria-label={props.label}
					>
						<defs>
							<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
								<stop
									offset="0%"
									style={{ stopColor: "var(--color-chart-6)", stopOpacity: 0.32 }}
								/>
								<stop offset="100%" style={{ stopColor: "var(--color-chart-6)", stopOpacity: 0 }} />
							</linearGradient>
						</defs>
						{props.view.comparePath !== "" && (
							<path
								d={props.view.comparePath}
								fill="none"
								className="stroke-chart-neutral"
								strokeWidth="2"
								strokeDasharray="5 5"
								vectorEffect="non-scaling-stroke"
							/>
						)}
						<path d={props.view.areaPath} fill={`url(#${gradientId})`} />
						<path
							d={props.view.linePath}
							fill="none"
							className="stroke-chart-6-active"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							vectorEffect="non-scaling-stroke"
						/>
					</svg>
					{active && (
						<>
							<span
								aria-hidden
								className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 border-l border-dashed border-chart-cursor"
								style={{ left: `${active.xPercent}%` }}
							/>
							<span
								aria-hidden
								className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background-secondary-default bg-chart-6-active ring-4 ring-chart-6/25"
								style={{ left: `${active.xPercent}%`, top: `${active.yPercent}%` }}
							/>
						</>
					)}
				</div>
				<div className="relative mt-2 h-4" aria-hidden>
					{props.view.xLabels.map((item) => (
						<span
							key={item.id}
							className={cx(
								"absolute whitespace-nowrap text-caption-1-regular text-text-secondary",
								ALIGN_SHIFT[item.align],
								item.isMinor && "hidden sm:block",
							)}
							style={{ left: `${item.xPercent}%` }}
						>
							{item.label}
						</span>
					))}
				</div>
				<div className="relative overflow-hidden">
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
		</div>
	)
}
