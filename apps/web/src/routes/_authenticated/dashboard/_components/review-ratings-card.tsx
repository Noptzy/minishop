import { RiStarLine } from "@remixicon/react"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { ColumnChart } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useReviewRatings } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function ReviewRatingsCard(): ReactElement {
	const view = useReviewRatings()

	return (
		<ListCard title={m.dashboard_ratings_title()} description={view.totalLabel} icon={RiStarLine}>
			<div className="flex flex-col gap-4 p-4">
				{view.isEmpty && (
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.emptyLabel}</Typography>
				)}
				{view.averageLabel !== null && (
					<Typography variant={TYPOGRAPHY_VARIANT.title} className="tabular-nums">
						{view.averageLabel}
					</Typography>
				)}
				{!view.isEmpty && <ColumnChart columns={view.columns} label={view.chartLabel} />}
			</div>
		</ListCard>
	)
}
