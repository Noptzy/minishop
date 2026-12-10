import type { TChartTip } from "@web/components/ui/charts/chart-tip"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { useChartTooltip } from "@web/components/ui/charts/use-chart-tooltip"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type THeatmapCell = {
	id: string
	level: number
	label: string
	tip?: TChartTip
	isBlank?: boolean
	isHighlighted?: boolean
}
export type THeatmapRow = { id: string; label: string; cells: THeatmapCell[] }
export type THeatmapColumn = { id: string; label: string }
export type THeatmapTone = "accent" | "purple"

type THeatmapProps = {
	rows: THeatmapRow[]
	columns: THeatmapColumn[]
	label: string
	lessLabel: string
	moreLabel: string
	tone: THeatmapTone
	isColumnLabelCentered?: boolean
}

const TONE_CLASS: Record<THeatmapTone, string> = {
	accent: "heatmap-accent",
	purple: "heatmap-purple",
}

const LEVEL_FILL = [
	"bg-(--color-heatmap-0)",
	"bg-(--color-heatmap-1)",
	"bg-(--color-heatmap-2)",
	"bg-(--color-heatmap-3)",
	"bg-(--color-heatmap-4)",
] as const

function levelFill(level: number): string {
	return LEVEL_FILL[level] ?? LEVEL_FILL[0]
}

export function Heatmap(props: THeatmapProps): ReactElement {
	const tooltip = useChartTooltip()

	return (
		<figure
			className={cx("m-0 flex flex-1 flex-col justify-between gap-3", TONE_CLASS[props.tone])}
			aria-label={props.label}
		>
			<div
				className="grid gap-1.5"
				style={{ gridTemplateColumns: `32px repeat(${props.columns.length}, minmax(0, 1fr))` }}
			>
				<span aria-hidden />
				{props.columns.map((column) => (
					<span
						key={column.id}
						aria-hidden
						className={cx(
							"truncate text-caption-1-regular tabular-nums text-text-secondary",
							props.isColumnLabelCentered && "text-center",
						)}
					>
						{column.label}
					</span>
				))}
				{props.rows.map((row) => (
					<div key={row.id} className="contents">
						<span className="flex items-center text-caption-1-regular text-text-secondary">
							{row.label}
						</span>
						{row.cells.map((cell) =>
							cell.isBlank ? (
								<span key={cell.id} aria-hidden />
							) : (
								<span
									key={cell.id}
									role="img"
									aria-label={cell.label}
									{...(cell.tip ? tooltip.bind(cell.tip) : {})}
									className={cx(
										"h-7 min-w-0 rounded-md transition-[filter] duration-150 hover:brightness-95",
										levelFill(cell.level),
										cell.isHighlighted &&
											"ring-2 ring-text-primary ring-offset-2 ring-offset-background-secondary-default",
									)}
								/>
							),
						)}
					</div>
				))}
			</div>
			<div className="flex items-center justify-end gap-1.5 text-caption-1-regular text-text-secondary">
				<span>{props.lessLabel}</span>
				{LEVEL_FILL.map((fill) => (
					<span key={fill} aria-hidden className={cx("size-3 rounded-[4px]", fill)} />
				))}
				<span>{props.moreLabel}</span>
			</div>
			<ChartTooltip placed={tooltip.placed} />
		</figure>
	)
}
