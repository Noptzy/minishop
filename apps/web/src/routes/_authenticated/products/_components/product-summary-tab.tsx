import { SectionBoundary } from "@web/components/ui"
import { DashboardCell } from "@web/routes/_authenticated/dashboard/_components/dashboard-cell"
import { ProductInfoCard } from "@web/routes/_authenticated/products/_components/product-info-card"
import { ProductRangeSwitch } from "@web/routes/_authenticated/products/_components/product-range-switch"
import { ProductSalesChartCard } from "@web/routes/_authenticated/products/_components/product-sales-chart-card"
import { ProductStatCards } from "@web/routes/_authenticated/products/_components/product-stat-cards"
import type { ReactElement } from "react"

export function ProductSummaryTab(): ReactElement {
	return (
		<div className="flex flex-col gap-4">
			<ProductRangeSwitch />
			<div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:col-span-12">
					<SectionBoundary>
						<ProductStatCards />
					</SectionBoundary>
				</div>
				<DashboardCell order={3} className="xl:col-span-8">
					<ProductSalesChartCard />
				</DashboardCell>
				<DashboardCell order={4} className="xl:col-span-4">
					<ProductInfoCard />
				</DashboardCell>
			</div>
		</div>
	)
}
