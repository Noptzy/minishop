import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type TFunnelStageView = {
	id: string
	label: string
	countLabel: string
	widthPercent: number
	conversionLabel: string | null
}

type TFunnelChartProps = { stages: TFunnelStageView[]; label: string }

const STAGE_FILL = ["bg-accent-600", "bg-accent-500", "bg-accent-400", "bg-accent-300"] as const

function stageFill(index: number): string {
	return STAGE_FILL[index] ?? STAGE_FILL[STAGE_FILL.length - 1] ?? "bg-accent-300"
}

export function FunnelChart(props: TFunnelChartProps): ReactElement {
	return (
		<ol className="flex flex-col gap-3" aria-label={props.label}>
			{props.stages.map((stage, index) => (
				<li key={stage.id} className="flex flex-col gap-1.5">
					<div className="flex items-baseline justify-between gap-3">
						<span className="min-w-0 truncate text-body-medium text-text-primary">
							{stage.label}
						</span>
						<span className="shrink-0 text-body-medium tabular-nums text-text-primary">
							{stage.countLabel}
						</span>
					</div>
					<div className="flex h-6 w-full justify-center rounded-md bg-background-tertiary-default">
						<div
							className={cx("h-full rounded-md", stageFill(index))}
							style={{ width: `${stage.widthPercent}%` }}
						/>
					</div>
					{stage.conversionLabel !== null && (
						<span className="text-caption-1-medium text-text-tertiary">
							{stage.conversionLabel}
						</span>
					)}
				</li>
			))}
		</ol>
	)
}
