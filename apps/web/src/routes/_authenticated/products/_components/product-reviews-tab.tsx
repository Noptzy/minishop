import { DashboardCell } from "@web/routes/_authenticated/dashboard/_components/dashboard-cell"
import { ProductReviewList } from "@web/routes/_authenticated/products/_components/product-review-list"
import { ReviewSummaryCard } from "@web/routes/_authenticated/products/_components/review-summary-card"
import type { ReactElement } from "react"

export function ProductReviewsTab(): ReactElement {
	return (
		<div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
			<DashboardCell order={0} className="xl:col-span-4">
				<ReviewSummaryCard />
			</DashboardCell>
			<DashboardCell order={1} className="xl:col-span-8">
				<ProductReviewList />
			</DashboardCell>
		</div>
	)
}
