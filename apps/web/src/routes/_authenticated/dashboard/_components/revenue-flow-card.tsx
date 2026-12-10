import { RiFlowChart } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { FlowChart } from "@web/components/ui/charts"
import { useRevenueFlow } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RevenueFlowCard(): ReactElement {
	const view = useRevenueFlow()

	return (
		<ChartCard
			icon={RiFlowChart}
			label={view.title}
			caption={view.caption}
			bodyClassName="mt-5"
			headline={<CardHeadline value={view.headline} suffix={view.suffix} />}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<FlowChart
					view={view.view}
					label={view.chartLabel}
					sourceHeading={view.sourceHeading}
					targetHeading={view.targetHeading}
				/>
			)}
		</ChartCard>
	)
}
