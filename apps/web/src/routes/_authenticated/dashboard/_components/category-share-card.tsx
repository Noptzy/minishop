import { RiPieChart2Line } from "@remixicon/react"
import { EmptyState, ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { DonutChart, seriesFill } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useCategoryShare } from "@web/routes/_authenticated/dashboard/_hooks"
import { cx } from "@web/utils"
import type { ReactElement } from "react"

export function CategoryShareCard(): ReactElement {
	const view = useCategoryShare()

	return (
		<ListCard
			title={m.dashboard_category_title()}
			description={m.dashboard_category_description()}
			icon={RiPieChart2Line}
		>
			{view.isEmpty && <EmptyState title={view.emptyTitle} />}
			{!view.isEmpty && (
				<div className="flex flex-col gap-5 p-4">
					<DonutChart
						values={view.values}
						label={view.chartLabel}
						center={
							<>
								<Typography variant={TYPOGRAPHY_VARIANT.section} className="tabular-nums">
									{view.centerLabel}
								</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.caption}>{view.centerCaption}</Typography>
							</>
						}
					/>
					<ul className="flex flex-col gap-3">
						{view.rows.map((row) => (
							<li key={row.id} className="flex items-center gap-3">
								<span
									className={cx("size-3 shrink-0 rounded-sm", seriesFill(row.colorIndex))}
									aria-hidden
								/>
								<Typography variant={TYPOGRAPHY_VARIANT.label} className="min-w-0 flex-1 truncate">
									{row.name}
								</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
									{row.revenueLabel}
								</Typography>
								<Typography
									variant={TYPOGRAPHY_VARIANT.label}
									className="w-10 text-end tabular-nums"
								>
									{row.percentLabel}
								</Typography>
							</li>
						))}
					</ul>
				</div>
			)}
		</ListCard>
	)
}
