import { PageHeader } from "@web/components/layout"
import { Guard, SectionBoundary } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { CategoryShareCard } from "@web/routes/_authenticated/dashboard/_components/category-share-card"
import { InventoryCard } from "@web/routes/_authenticated/dashboard/_components/inventory-card"
import { OrderCalendarCard } from "@web/routes/_authenticated/dashboard/_components/order-calendar-card"
import { OrderHeatmapCard } from "@web/routes/_authenticated/dashboard/_components/order-heatmap-card"
import { ProductFunnelCard } from "@web/routes/_authenticated/dashboard/_components/product-funnel-card"
import { QuickActionsCard } from "@web/routes/_authenticated/dashboard/_components/quick-actions-card"
import { RangeSwitch } from "@web/routes/_authenticated/dashboard/_components/range-switch"
import { RecentChangesCard } from "@web/routes/_authenticated/dashboard/_components/recent-changes-card"
import { RecentOrdersCard } from "@web/routes/_authenticated/dashboard/_components/recent-orders-card"
import { RevenueChartCard } from "@web/routes/_authenticated/dashboard/_components/revenue-chart-card"
import { RevenueFlowCard } from "@web/routes/_authenticated/dashboard/_components/revenue-flow-card"
import { ReviewRatingsCard } from "@web/routes/_authenticated/dashboard/_components/review-ratings-card"
import { StatCards } from "@web/routes/_authenticated/dashboard/_components/stat-cards"
import { TopProductsCard } from "@web/routes/_authenticated/dashboard/_components/top-products-card"
import type { ReactElement } from "react"

export function DashboardPage(): ReactElement {
	return (
		<Guard permissions={[PERMISSIONS.dashboard.view]}>
			<div className="flex flex-col gap-6">
				<PageHeader
					title={m.nav_dashboard()}
					description={m.dashboard_description()}
					action={<RangeSwitch />}
				/>
				<SectionBoundary>
					<StatCards />
				</SectionBoundary>
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
					<div className="xl:col-span-2">
						<SectionBoundary>
							<RevenueChartCard />
						</SectionBoundary>
					</div>
					<SectionBoundary>
						<CategoryShareCard />
					</SectionBoundary>
				</div>
				<SectionBoundary>
					<OrderCalendarCard />
				</SectionBoundary>
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
					<div className="xl:col-span-2">
						<SectionBoundary>
							<OrderHeatmapCard />
						</SectionBoundary>
					</div>
					<SectionBoundary>
						<ProductFunnelCard />
					</SectionBoundary>
				</div>
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
					<div className="xl:col-span-2">
						<SectionBoundary>
							<RevenueFlowCard />
						</SectionBoundary>
					</div>
					<SectionBoundary>
						<ReviewRatingsCard />
					</SectionBoundary>
				</div>
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
					<SectionBoundary>
						<TopProductsCard />
					</SectionBoundary>
					<SectionBoundary>
						<InventoryCard />
					</SectionBoundary>
					<SectionBoundary>
						<RecentOrdersCard />
					</SectionBoundary>
				</div>
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
					<div className="xl:col-span-2">
						<SectionBoundary>
							<RecentChangesCard />
						</SectionBoundary>
					</div>
					<QuickActionsCard />
				</div>
			</div>
		</Guard>
	)
}
