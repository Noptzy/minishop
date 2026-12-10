import { fractionOf } from "@web/components/ui/charts/chart-math"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import type { ReactElement } from "react"

export type TBarListRow = {
	id: string
	label: string
	valueLabel: string
	value: number
	caption?: string
}

type TBarListProps = {
	rows: TBarListRow[]
}

export function BarList(props: TBarListProps): ReactElement {
	const max = Math.max(0, ...props.rows.map((row) => row.value))

	return (
		<ol className="flex flex-col gap-4">
			{props.rows.map((row, index) => (
				<li key={row.id} className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-3">
						<div className="flex min-w-0 items-center gap-3">
							<span className="w-4 shrink-0 text-end text-caption-1-medium tabular-nums text-text-tertiary">
								{index + 1}
							</span>
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="truncate">
								{row.label}
							</Typography>
						</div>
						<Typography variant={TYPOGRAPHY_VARIANT.label} className="shrink-0 tabular-nums">
							{row.valueLabel}
						</Typography>
					</div>
					<div className="ms-7 h-1.5 overflow-hidden rounded-full bg-background-tertiary-default">
						<div
							className="h-full rounded-full bg-accent-600"
							style={{ width: `${fractionOf(row.value, max) * 100}%` }}
						/>
					</div>
					{row.caption && (
						<Typography variant={TYPOGRAPHY_VARIANT.caption} className="ms-7">
							{row.caption}
						</Typography>
					)}
				</li>
			))}
		</ol>
	)
}
