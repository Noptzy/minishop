import { RiArrowRightSLine, RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { EmptyState, ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useRecentOrders } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RecentOrdersCard(): ReactElement {
	const view = useRecentOrders()

	return (
		<ListCard
			title={m.dashboard_recent_orders_title()}
			description={m.dashboard_recent_orders_description()}
			icon={RiShoppingBag3Line}
		>
			{view.orders.length === 0 && <EmptyState title={view.emptyTitle} />}
			<ul className="divide-y divide-separator-border">
				{view.orders.map((order) => (
					<li key={order.id}>
						<Link
							to="/orders/$orderId"
							params={{ orderId: order.id }}
							className="flex items-center gap-3 px-4 py-3 outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
						>
							<span className="flex min-w-0 flex-1 flex-col">
								<Typography variant={TYPOGRAPHY_VARIANT.label} className="truncate">
									{order.title}
								</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.caption}>{order.subtitle}</Typography>
							</span>
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="tabular-nums">
								{order.total}
							</Typography>
							<RiArrowRightSLine
								className="size-5 shrink-0 text-foreground-icon-tertiary"
								aria-hidden
							/>
						</Link>
					</li>
				))}
			</ul>
		</ListCard>
	)
}
