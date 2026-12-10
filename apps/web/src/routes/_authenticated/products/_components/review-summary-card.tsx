import { RiStarFill, RiStarLine } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { StarRow } from "@web/routes/_authenticated/products/_components/star-row"
import { useReviewSummary } from "@web/routes/_authenticated/products/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function ReviewSummaryCard(): ReactElement {
	const view = useReviewSummary()
	const summary = view.summary

	return (
		<ChartCard
			icon={RiStarLine}
			label={view.title}
			caption={summary.isEmpty ? undefined : view.caption}
			headline={
				!summary.isEmpty && (
					<CardHeadline value={summary.averageLabel} suffix={summary.totalLabel}>
						<StarRow filled={summary.filledStars} label={summary.starsLabel} />
					</CardHeadline>
				)
			}
		>
			{summary.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!summary.isEmpty && (
				<div className="flex flex-col gap-3">
					<ul className="flex flex-col gap-1" aria-label={view.filterLabel}>
						{summary.bars.map((bar) => (
							<li key={bar.id}>
								<button
									type="button"
									aria-pressed={bar.isActive}
									aria-label={bar.actionLabel}
									onClick={() => view.toggle(bar.stars)}
									className={cx(
										"flex w-full items-center gap-3 rounded-xl px-2 py-1.5 outline-none transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
										bar.isActive && "bg-background-primary-default shadow-card",
									)}
								>
									<span className="flex w-8 items-center gap-0.5 text-body-medium tabular-nums text-text-primary">
										{bar.stars}
										<RiStarFill className="size-3.5 text-chart-8" aria-hidden />
									</span>
									<span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-chart-track">
										<span
											className="dashboard-bar-grow absolute inset-y-0 start-0 rounded-full bg-chart-8"
											style={{ width: `${bar.widthPercent}%` }}
										/>
									</span>
									<span className="w-10 text-end text-body-2-regular tabular-nums text-text-secondary">
										{bar.countLabel}
									</span>
								</button>
							</li>
						))}
					</ul>
					{view.hasRating && (
						<button
							type="button"
							onClick={view.clear}
							className="self-start rounded-lg px-2 py-1 text-body-2-medium text-button-ghost-foreground outline-none transition-colors duration-150 hover:bg-button-ghost-background focus-visible:ring-2 focus-visible:ring-border-focus-ring"
						>
							{view.clearLabel}
						</button>
					)}
				</div>
			)}
		</ChartCard>
	)
}
