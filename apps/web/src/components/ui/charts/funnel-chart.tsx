import { RiArrowDownLine } from "@remixicon/react"
import { cx } from "@web/utils/cx"
import { Fragment, type ReactElement } from "react"

export type TFunnelStageView = {
	id: string
	label: string
	countLabel: string
	widthPercent: number
	conversionLabel: string | null
}

type TFunnelChartProps = { stages: TFunnelStageView[]; label: string }

const STAGE_FILL = ["bg-chart-6/55", "bg-chart-6/42", "bg-chart-6/32", "bg-chart-6/24"] as const

function stageFill(index: number): string {
	return STAGE_FILL[index] ?? STAGE_FILL[STAGE_FILL.length - 1] ?? "bg-chart-6/24"
}

export function FunnelChart(props: TFunnelChartProps): ReactElement {
	return (
		<ol className="flex flex-1 flex-col justify-between gap-1" aria-label={props.label}>
			{props.stages.map((stage, index) => (
				<Fragment key={stage.id}>
					{stage.conversionLabel !== null && (
						<li className="flex items-center gap-1.5 ps-3 text-caption-1-regular text-text-secondary">
							<RiArrowDownLine className="size-3.5" aria-hidden />
							{stage.conversionLabel}
						</li>
					)}
					<li className="relative h-9 overflow-hidden rounded-xl bg-background-primary-default shadow-card">
						<span
							aria-hidden
							className={cx(
								"dashboard-bar-grow absolute inset-y-0 start-0 rounded-xl",
								stageFill(index),
							)}
							style={{ width: `${stage.widthPercent}%` }}
						/>
						<span className="relative flex h-full items-center justify-between gap-3 px-3">
							<span className="truncate text-body-2-medium text-text-primary">{stage.label}</span>
							<span className="shrink-0 text-body-medium tabular-nums text-text-primary">
								{stage.countLabel}
							</span>
						</span>
					</li>
				</Fragment>
			))}
		</ol>
	)
}
