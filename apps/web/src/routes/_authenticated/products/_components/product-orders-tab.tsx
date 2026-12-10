import { RiArrowRightSLine, RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { CardEmpty, ChartCard } from "@web/components/ui"
import { categoryTint } from "@web/components/ui/charts"
import { DashboardCell } from "@web/routes/_authenticated/dashboard/_components/dashboard-cell"
import { ProductLoadMore } from "@web/routes/_authenticated/products/_components/product-load-more"
import { useProductOrders } from "@web/routes/_authenticated/products/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

function ProductOrdersCard(): ReactElement {
	const view = useProductOrders()

	return (
		<ChartCard icon={RiShoppingBag3Line} label={view.title} caption={view.caption}>
			{view.rows.length === 0 && <CardEmpty description={view.emptyDescription} />}
			{view.rows.length > 0 && (
				<ul className="overflow-hidden rounded-2xl bg-background-primary-default shadow-card">
					{view.rows.map((order) => (
						<li key={order.id} className="border-b border-separator-border last:border-b-0">
							<Link
								to="/orders/$orderId"
								params={{ orderId: order.id }}
								aria-label={view.openLabel(order.code)}
								className="grid grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-3 px-4 py-3 outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:bg-background-primary-hover"
							>
								<span className="flex min-w-0 items-center gap-3">
									<span
										className={cx(
											"flex size-9 shrink-0 items-center justify-center rounded-full text-caption-1-medium text-text-primary",
											categoryTint(order.tone),
										)}
										aria-hidden
									>
										{order.initials}
									</span>
									<span className="flex min-w-0 flex-col">
										<span className="truncate text-body-medium text-text-primary">
											{order.buyer}
										</span>
										<span className="truncate text-caption-1-regular text-text-secondary">
											{order.code} · {order.itemsLabel}
										</span>
									</span>
								</span>
								<span className="flex flex-col items-end">
									<span className="text-body-medium tabular-nums text-text-primary">
										{order.totalLabel}
									</span>
									<span
										className="text-caption-1-regular text-text-secondary"
										title={order.dateLabel}
									>
										{order.timeLabel}
									</span>
								</span>
								<RiArrowRightSLine className="size-4 text-foreground-icon-tertiary" aria-hidden />
							</Link>
						</li>
					))}
				</ul>
			)}
			<ProductLoadMore
				hasMore={view.hasMore}
				isLoading={view.isLoadingMore}
				label={view.loadMoreLabel}
				onLoad={view.loadMore}
			/>
		</ChartCard>
	)
}

export function ProductOrdersTab(): ReactElement {
	return (
		<DashboardCell order={0} className="w-full">
			<ProductOrdersCard />
		</DashboardCell>
	)
}
