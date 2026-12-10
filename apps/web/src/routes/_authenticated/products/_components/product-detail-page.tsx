import { Guard, Tab, TabList, TabPanel, Tabs } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { ProductDetailHeader } from "@web/routes/_authenticated/products/_components/product-detail-header"
import { ProductDialogs } from "@web/routes/_authenticated/products/_components/product-dialogs"
import { ProductHistoryTab } from "@web/routes/_authenticated/products/_components/product-history-tab"
import { ProductOrdersTab } from "@web/routes/_authenticated/products/_components/product-orders-tab"
import { ProductReviewsTab } from "@web/routes/_authenticated/products/_components/product-reviews-tab"
import { ProductSummaryTab } from "@web/routes/_authenticated/products/_components/product-summary-tab"
import { PRODUCT_TAB } from "@web/routes/_authenticated/products/_constants"
import { useProductTabs } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductDetailPage(): ReactElement {
	const view = useProductTabs()

	return (
		<Guard permissions={[PERMISSIONS.products.list]}>
			<div className="flex flex-col gap-5">
				<ProductDetailHeader />
				<Tabs selectedKey={view.selected} onSelectionChange={view.select} className="gap-5">
					<TabList aria-label={view.label} items={view.tabs}>
						{(tab) => (
							<Tab id={tab.id} count={tab.count} className="px-1.5 sm:px-2.5">
								{tab.label}
							</Tab>
						)}
					</TabList>
					<TabPanel id={PRODUCT_TAB.summary}>
						<ProductSummaryTab />
					</TabPanel>
					<TabPanel id={PRODUCT_TAB.reviews}>
						<ProductReviewsTab />
					</TabPanel>
					<Guard permissions={[PERMISSIONS.orders.list]}>
						<TabPanel id={PRODUCT_TAB.orders}>
							<ProductOrdersTab />
						</TabPanel>
					</Guard>
					<Guard permissions={[PERMISSIONS.audit.list]}>
						<TabPanel id={PRODUCT_TAB.history}>
							<ProductHistoryTab />
						</TabPanel>
					</Guard>
				</Tabs>
				<ProductDialogs />
			</div>
		</Guard>
	)
}
