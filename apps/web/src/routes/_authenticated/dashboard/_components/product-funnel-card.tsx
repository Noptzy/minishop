import { RiFilter3Line } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { FunnelChart } from "@web/components/ui/charts"
import { useProductFunnel } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function ProductFunnelCard(): ReactElement {
	const view = useProductFunnel()

	return (
		<ChartCard
			icon={RiFilter3Line}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.headline} suffix={view.suffix} />}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && <FunnelChart stages={view.stages} label={view.chartLabel} />}
		</ChartCard>
	)
}
