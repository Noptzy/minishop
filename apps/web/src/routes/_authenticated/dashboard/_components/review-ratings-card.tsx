import { RiStarFill, RiStarLine } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { useChartTooltip } from "@web/components/ui/charts/use-chart-tooltip"
import { useReviewRatings } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function ReviewRatingsCard(): ReactElement {
	const view = useReviewRatings()
	const tooltip = useChartTooltip()

	return (
		<ChartCard
			icon={RiStarLine}
			label={view.title}
			caption={view.isEmpty ? undefined : view.positiveLabel}
			headline={
				!view.isEmpty && (
					<CardHeadline value={view.averageLabel} suffix={view.totalLabel}>
						<span
							className="flex items-center text-chart-8"
							role="img"
							aria-label={view.starsLabel}
						>
							{view.stars.map((star) =>
								star.isFilled ? (
									<RiStarFill key={star.id} className="size-4" aria-hidden />
								) : (
									<RiStarLine key={star.id} className="size-4" aria-hidden />
								),
							)}
						</span>
					</CardHeadline>
				)
			}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<ul className="flex flex-1 flex-col justify-between gap-2" aria-label={view.chartLabel}>
					{view.rows.map((row) => (
						<li key={row.id} className="flex items-center gap-3">
							<span className="flex w-8 items-center gap-0.5 text-body-medium tabular-nums text-text-primary">
								{row.stars}
								<RiStarFill className="size-3.5 text-chart-8" aria-hidden />
							</span>
							<span
								{...tooltip.bind(row.tip)}
								className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-chart-track"
							>
								<span
									className="dashboard-bar-grow absolute inset-y-0 start-0 rounded-full bg-chart-8"
									style={{ width: `${row.widthPercent}%` }}
								/>
							</span>
							<span className="w-16 text-end text-body-2-regular tabular-nums text-text-secondary">
								{row.countLabel}
							</span>
						</li>
					))}
				</ul>
			)}
			<ChartTooltip placed={tooltip.placed} />
		</ChartCard>
	)
}
