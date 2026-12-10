import { fractionOf } from "@web/components/ui/charts/chart-math"
import { categoryTint } from "@web/components/ui/charts/chart-palette"
import { cx } from "@web/utils/cx"
import type { ReactElement, ReactNode } from "react"

export type TBarListRow = {
	id: string
	label: string
	valueLabel: string
	value: number
	caption?: string
	tone: number
	imageUrl?: string | null
}

type TBarListProps = {
	rows: TBarListRow[]
	label: string
	renderLabel?: (row: TBarListRow) => ReactNode
}

export function BarList(props: TBarListProps): ReactElement {
	const max = Math.max(0, ...props.rows.map((row) => row.value))

	return (
		<ol className="flex flex-col gap-1.5" aria-label={props.label}>
			{props.rows.map((row, index) => (
				<li
					key={row.id}
					className="relative flex items-center gap-3 overflow-hidden rounded-xl px-2 py-1.5"
				>
					<span
						aria-hidden
						className={cx(
							"dashboard-bar-grow absolute inset-y-0 start-0 rounded-xl",
							categoryTint(row.tone),
						)}
						style={{ width: `${fractionOf(row.value, max) * 100}%` }}
					/>
					<span className="relative w-4 shrink-0 text-center text-body-2-medium tabular-nums text-text-secondary">
						{index + 1}
					</span>
					{row.imageUrl !== undefined && (
						<span className="relative size-8 shrink-0 overflow-hidden rounded-xl bg-background-tertiary-default">
							{row.imageUrl && (
								<img src={row.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
							)}
						</span>
					)}
					<span className="relative flex min-w-0 flex-1 flex-col">
						<span className="truncate text-body-medium text-text-primary">
							{props.renderLabel ? props.renderLabel(row) : row.label}
						</span>
						{row.caption && (
							<span className="truncate text-caption-1-regular text-text-secondary">
								{row.caption}
							</span>
						)}
					</span>
					<span className="relative shrink-0 text-body-medium tabular-nums text-text-primary">
						{row.valueLabel}
					</span>
				</li>
			))}
		</ol>
	)
}
