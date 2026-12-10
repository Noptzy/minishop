import { Guard, SectionBoundary } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { AttentionCard } from "@web/routes/_authenticated/dashboard/_components/attention-card"
import { CategoryShareCard } from "@web/routes/_authenticated/dashboard/_components/category-share-card"
import { DashboardCell } from "@web/routes/_authenticated/dashboard/_components/dashboard-cell"
import { DashboardHeader } from "@web/routes/_authenticated/dashboard/_components/dashboard-header"
import { InventoryCard } from "@web/routes/_authenticated/dashboard/_components/inventory-card"
import { OrderCalendarCard } from "@web/routes/_authenticated/dashboard/_components/order-calendar-card"
import { OrderHeatmapCard } from "@web/routes/_authenticated/dashboard/_components/order-heatmap-card"
import { ProductFunnelCard } from "@web/routes/_authenticated/dashboard/_components/product-funnel-card"
import { RecentChangesCard } from "@web/routes/_authenticated/dashboard/_components/recent-changes-card"
import { RecentOrdersCard } from "@web/routes/_authenticated/dashboard/_components/recent-orders-card"
import { RevenueChartCard } from "@web/routes/_authenticated/dashboard/_components/revenue-chart-card"
import { RevenueFlowCard } from "@web/routes/_authenticated/dashboard/_components/revenue-flow-card"
import { ReviewRatingsCard } from "@web/routes/_authenticated/dashboard/_components/review-ratings-card"
import { StatCards } from "@web/routes/_authenticated/dashboard/_components/stat-cards"
import { TopProductsCard } from "@web/routes/_authenticated/dashboard/_components/top-products-card"
import type { ReactElement } from "react"

const WIDE = "sm:col-span-2 xl:col-span-8"
const SIDE = "sm:col-span-2 xl:col-span-4"
const THIRD = "xl:col-span-4"

export function DashboardPage(): ReactElement {
	return (
		<Guard permissions={[PERMISSIONS.dashboard.view]}>
			<DashboardHeader />
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12">
				<div
					{...tourAnchor(TOUR_TARGET.stats)}
					className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2 xl:col-span-12 xl:grid-cols-4"
				>
					<SectionBoundary>
						<StatCards />
					</SectionBoundary>
				</div>
				<DashboardCell order={4} className={WIDE} anchor={tourAnchor(TOUR_TARGET.charts)}>
					<RevenueChartCard />
				</DashboardCell>
				<DashboardCell order={5} className={SIDE}>
					<AttentionCard />
				</DashboardCell>
				<DashboardCell order={6} className={WIDE}>
					<RevenueFlowCard />
				</DashboardCell>
				<DashboardCell order={7} className={SIDE}>
					<CategoryShareCard />
				</DashboardCell>
				<DashboardCell order={8} className={WIDE}>
					<RecentOrdersCard />
				</DashboardCell>
				<DashboardCell order={9} className={SIDE}>
					<TopProductsCard />
				</DashboardCell>
				<DashboardCell order={10} className={THIRD}>
					<OrderCalendarCard />
				</DashboardCell>
				<DashboardCell order={11} className={THIRD}>
					<OrderHeatmapCard />
				</DashboardCell>
				<DashboardCell order={12} className={SIDE}>
					<ReviewRatingsCard />
				</DashboardCell>
				<DashboardCell order={13} className={THIRD}>
					<ProductFunnelCard />
				</DashboardCell>
				<DashboardCell order={14} className={THIRD}>
					<InventoryCard />
				</DashboardCell>
				<DashboardCell order={15} className={SIDE}>
					<RecentChangesCard />
				</DashboardCell>
			</div>
		</Guard>
	)
}
