import { RiArrowLeftLine, RiListCheck2, RiUserLine } from "@remixicon/react"
import { PageHeader } from "@web/components/layout"
import { Button, Guard, ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { OrderItemsTable } from "@web/routes/_authenticated/orders/_components/order-items-table"
import { OrderSummary } from "@web/routes/_authenticated/orders/_components/order-summary"
import { useOrderDetail } from "@web/routes/_authenticated/orders/_hooks"
import type { ReactElement } from "react"

export function OrderDetailPage(): ReactElement {
	const view = useOrderDetail()

	return (
		<Guard permissions={[PERMISSIONS.orders.view]}>
			<div className="flex flex-col gap-6">
				<PageHeader
					title={m.order_detail_title({ code: view.order.code })}
					description={m.order_detail_description()}
					action={
						<Button variant="secondary" leadingIcon={RiArrowLeftLine} onClick={view.backToList}>
							{m.order_back_to_list()}
						</Button>
					}
				/>
				<ListCard
					title={m.order_customer_title()}
					description={m.order_customer_description()}
					icon={RiUserLine}
				>
					<OrderSummary order={view.order} />
				</ListCard>
				<ListCard
					title={m.order_items_title()}
					description={view.order.itemSummary}
					icon={RiListCheck2}
				>
					<OrderItemsTable items={view.order.items} />
					<div className="flex items-center justify-between gap-3 border-t border-separator-border p-4">
						<Typography variant={TYPOGRAPHY_VARIANT.label}>{m.order_total_label()}</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.section}>{view.order.totalLabel}</Typography>
					</div>
				</ListCard>
			</div>
		</Guard>
	)
}
