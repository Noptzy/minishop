import { RiShareForwardLine } from "@remixicon/react"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { FlowChart } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useRevenueFlow } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RevenueFlowCard(): ReactElement {
	const view = useRevenueFlow()

	return (
		<ListCard
			title={m.dashboard_flow_title()}
			description={m.dashboard_flow_description()}
			icon={RiShareForwardLine}
		>
			<div className="p-4">
				{view.isEmpty && (
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.emptyLabel}</Typography>
				)}
				{!view.isEmpty && (
					<FlowChart
						layout={view.layout}
						label={view.chartLabel}
						linkTitle={view.linkTitle}
						nodeTitle={view.nodeTitle}
					/>
				)}
			</div>
		</ListCard>
	)
}
