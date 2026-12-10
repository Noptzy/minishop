import { RiShoppingBag3Line } from "@remixicon/react"
import { PageHeader } from "@web/components/layout"
import { Guard, ListCard } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { OrderFilters } from "@web/routes/_authenticated/orders/_components/order-filters"
import { OrdersPagination } from "@web/routes/_authenticated/orders/_components/orders-pagination"
import { OrdersTable } from "@web/routes/_authenticated/orders/_components/orders-table"
import type { ReactElement } from "react"

export function OrdersPage(): ReactElement {
	return (
		<Guard permissions={[PERMISSIONS.orders.list]}>
			<div className="flex flex-col gap-6">
				<PageHeader title={m.orders_title()} description={m.orders_description()} />
				<ListCard
					title={m.orders_list_title()}
					icon={RiShoppingBag3Line}
					description={m.orders_list_description()}
					filters={
						<div {...tourAnchor(TOUR_TARGET.orderFilters)}>
							<OrderFilters />
						</div>
					}
					footer={<OrdersPagination />}
				>
					<div {...tourAnchor(TOUR_TARGET.orderList)}>
						<OrdersTable />
					</div>
				</ListCard>
			</div>
		</Guard>
	)
}
