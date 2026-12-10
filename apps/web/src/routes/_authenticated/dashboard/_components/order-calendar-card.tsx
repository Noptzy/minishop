import { RiCalendarLine } from "@remixicon/react"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { Heatmap } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useOrderCalendar } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function OrderCalendarCard(): ReactElement {
	const view = useOrderCalendar()

	return (
		<ListCard
			title={m.dashboard_calendar_title()}
			description={m.dashboard_calendar_description()}
			icon={RiCalendarLine}
		>
			<div className="p-4">
				{view.isEmpty && (
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.emptyLabel}</Typography>
				)}
				{!view.isEmpty && (
					<Heatmap
						rows={view.rows}
						columns={view.columns}
						label={view.chartLabel}
						lessLabel={view.lessLabel}
						moreLabel={view.moreLabel}
					/>
				)}
			</div>
		</ListCard>
	)
}
