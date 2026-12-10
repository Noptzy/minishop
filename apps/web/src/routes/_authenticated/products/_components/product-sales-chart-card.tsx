import { RiLineChartLine } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { AreaChart, DeltaChip } from "@web/components/ui/charts"
import { useProductSalesChart } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductSalesChartCard(): ReactElement {
	const view = useProductSalesChart()

	return (
		<ChartCard
			icon={RiLineChartLine}
			label={view.headline.label}
			bodyClassName="mt-5"
			headline={
				<>
					<CardHeadline value={view.headline.value}>
						<DeltaChip direction={view.headline.deltaDirection} label={view.headline.deltaLabel} />
					</CardHeadline>
					<p className="mt-0.5 text-body-2-regular tabular-nums text-text-secondary">
						{view.headline.compare}
					</p>
				</>
			}
			aside={
				<dl className="flex items-center gap-4 text-body-2-medium text-text-secondary">
					<div className="flex items-center gap-1.5">
						<span className="h-0.5 w-4 rounded-full bg-chart-6-active" aria-hidden />
						<dt>{view.currentLegend}</dt>
					</div>
					<div className="flex items-center gap-1.5">
						<span className="h-0 w-4 border-t-2 border-dashed border-chart-neutral" aria-hidden />
						<dt>{view.previousLegend}</dt>
					</div>
				</dl>
			}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<AreaChart
					view={view.view}
					label={view.chartLabel}
					activeIndex={view.activeIndex}
					onActiveChange={view.setActive}
				/>
			)}
		</ChartCard>
	)
}
