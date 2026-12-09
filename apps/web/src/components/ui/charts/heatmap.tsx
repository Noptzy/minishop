import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type THeatmapCell = { id: string; level: number; label: string; isBlank?: boolean }
export type THeatmapRow = { id: string; label: string; cells: THeatmapCell[] }
export type THeatmapColumn = { id: string; label: string }

type THeatmapProps = {
	rows: THeatmapRow[]
	columns: THeatmapColumn[]
	label: string
	lessLabel: string
	moreLabel: string
}

const LEVEL_FILL = [
	"bg-background-tertiary-default",
	"bg-accent-200",
	"bg-accent-300",
	"bg-accent-400",
	"bg-accent-600",
] as const

function levelFill(level: number): string {
	return LEVEL_FILL[level] ?? LEVEL_FILL[0]
}

export function Heatmap(props: THeatmapProps): ReactElement {
	return (
		<figure className="m-0 flex flex-col gap-3" aria-label={props.label}>
			<div className="overflow-x-auto">
				<div className="flex min-w-[28rem] flex-col gap-1.5">
					<div className="flex items-center gap-1.5">
						<span className="w-10 shrink-0" />
						{props.columns.map((column) => (
							<span
								key={column.id}
								className="min-w-0 flex-1 text-center text-caption-1-medium tabular-nums text-text-tertiary"
							>
								{column.label}
							</span>
						))}
					</div>
					{props.rows.map((row) => (
						<div key={row.id} className="flex items-center gap-1.5">
							<span className="w-10 shrink-0 text-caption-1-medium text-text-secondary">
								{row.label}
							</span>
							{row.cells.map((cell) =>
								cell.isBlank ? (
									<span key={cell.id} aria-hidden className="h-8 min-w-0 flex-1" />
								) : (
									<span
										key={cell.id}
										role="img"
										aria-label={cell.label}
										title={cell.label}
										className={cx("h-8 min-w-0 flex-1 rounded-md", levelFill(cell.level))}
									/>
								),
							)}
						</div>
					))}
				</div>
			</div>
			<div className="flex items-center justify-end gap-2 text-caption-1-medium text-text-tertiary">
				<span>{props.lessLabel}</span>
				{LEVEL_FILL.map((fill) => (
					<span key={fill} aria-hidden className={cx("size-3.5 rounded-sm", fill)} />
				))}
				<span>{props.moreLabel}</span>
			</div>
		</figure>
	)
}
