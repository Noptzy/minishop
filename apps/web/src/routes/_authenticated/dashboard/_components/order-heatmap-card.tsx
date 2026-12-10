import { RiTimeLine } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { Heatmap } from "@web/components/ui/charts"
import { useOrderHeatmap } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function OrderHeatmapCard(): ReactElement {
	const view = useOrderHeatmap()

	return (
		<ChartCard
			icon={RiTimeLine}
			label={view.title}
			caption={view.peakCaption ?? undefined}
			headline={
				view.headline !== null && (
					<CardHeadline value={view.headline} suffix={view.peakSlotLabel ?? undefined} />
				)
			}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<Heatmap
					tone="purple"
					isColumnLabelCentered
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
