import { RiFilterLine } from "@remixicon/react"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { FunnelChart } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useProductFunnel } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function ProductFunnelCard(): ReactElement {
	const view = useProductFunnel()

	return (
		<ListCard
			title={m.dashboard_funnel_title()}
			description={m.dashboard_funnel_description()}
			icon={RiFilterLine}
		>
			<div className="p-4">
				{view.isEmpty && (
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.emptyLabel}</Typography>
				)}
				{!view.isEmpty && <FunnelChart stages={view.stages} label={view.chartLabel} />}
			</div>
		</ListCard>
	)
}
