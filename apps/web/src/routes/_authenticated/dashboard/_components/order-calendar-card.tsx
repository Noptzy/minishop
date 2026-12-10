import { RiCalendar2Line } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { DeltaChip, Heatmap } from "@web/components/ui/charts"
import { useOrderCalendar } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function OrderCalendarCard(): ReactElement {
	const view = useOrderCalendar()

	return (
		<ChartCard
			icon={RiCalendar2Line}
			label={view.title}
			caption={view.peakLabel ?? undefined}
			headline={
				<CardHeadline value={view.totalLabel}>
					<DeltaChip direction={view.deltaDirection} label={view.deltaLabel} />
				</CardHeadline>
			}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<Heatmap
					tone="accent"
					rows={view.rows}
					columns={view.columns}
					label={view.chartLabel}
					lessLabel={view.lessLabel}
					moreLabel={view.moreLabel}
				/>
			)}
		</ChartCard>
	)
}
