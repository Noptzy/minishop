import { RiLineChartLine } from "@remixicon/react"
import { EmptyState, ListCard } from "@web/components/ui"
import { AreaChart } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useRevenueChart } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RevenueChartCard(): ReactElement {
	const view = useRevenueChart()

	return (
		<ListCard
			title={m.dashboard_chart_title()}
			description={view.totalLabel}
			icon={RiLineChartLine}
		>
			<div className="p-4">
				{view.isEmpty && <EmptyState title={view.emptyTitle} description={view.emptyDescription} />}
				{!view.isEmpty && <AreaChart view={view.view} label={view.chartLabel} />}
			</div>
		</ListCard>
	)
}
