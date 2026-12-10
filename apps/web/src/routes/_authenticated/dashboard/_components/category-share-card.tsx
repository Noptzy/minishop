import { RiPieChart2Line } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { categoryFill, DonutChart } from "@web/components/ui/charts"
import { useCategoryShare } from "@web/routes/_authenticated/dashboard/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function CategoryShareCard(): ReactElement {
	const view = useCategoryShare()

	return (
		<ChartCard
			icon={RiPieChart2Line}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.topName} suffix={view.topSuffix} />}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<div className="flex flex-1 flex-col items-center justify-between gap-4">
					<DonutChart
						values={view.values}
						tips={view.tips}
						label={view.chartLabel}
						center={
							<>
								<span className="text-headline-semibold tabular-nums text-text-primary">
									{view.centerLabel}
								</span>
								<span className="text-caption-1-regular text-text-secondary">
									{view.centerCaption}
								</span>
							</>
						}
					/>
					<ul className="flex w-full flex-col gap-1">
						{view.rows.map((row) => (
							<li
								key={row.id}
								className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors duration-150 hover:bg-background-secondary-hover"
							>
								<span
									className={cx("size-2.5 shrink-0 rounded-full", categoryFill(row.tone))}
									aria-hidden
								/>
								<span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">
									{row.name}
								</span>
								<span className="hidden text-body-2-regular tabular-nums text-text-secondary min-[400px]:inline">
									{row.revenueLabel}
								</span>
								<span className="w-10 text-end text-body-medium tabular-nums text-text-primary">
									{row.percentLabel}
								</span>
							</li>
						))}
					</ul>
				</div>
			)}
		</ChartCard>
	)
}
