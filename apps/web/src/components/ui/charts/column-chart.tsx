import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type TColumnView = {
	id: string
	label: string
	valueLabel: string
	heightPercent: number
	isTallest: boolean
	description: string
}

type TColumnChartProps = { columns: TColumnView[]; label: string }

export function ColumnChart(props: TColumnChartProps): ReactElement {
	return (
		<ul className="flex h-44 items-end gap-3" aria-label={props.label}>
			{props.columns.map((column) => (
				<li
					key={column.id}
					title={column.description}
					className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
				>
					<span className="text-caption-1-medium tabular-nums text-text-secondary">
						{column.valueLabel}
					</span>
					<div className="flex w-full flex-1 items-end">
						<div
							role="img"
							aria-label={column.description}
							className={cx(
								"w-full rounded-t-md",
								column.isTallest && "bg-accent-600",
								!column.isTallest && "bg-accent-300",
							)}
							style={{ height: `${column.heightPercent}%` }}
						/>
					</div>
					<span className="text-caption-1-medium text-text-secondary">{column.label}</span>
				</li>
			))}
		</ul>
	)
}
