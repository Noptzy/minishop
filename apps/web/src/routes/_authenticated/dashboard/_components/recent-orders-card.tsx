import { RiArrowRightSLine, RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { categoryTint } from "@web/components/ui/charts"
import { useRecentOrders } from "@web/routes/_authenticated/dashboard/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const ROW_GRID =
	"grid grid-cols-[minmax(0,1fr)_16px] items-center gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_24px]"

export function RecentOrdersCard(): ReactElement {
	const view = useRecentOrders()

	return (
		<ChartCard
			icon={RiShoppingBag3Line}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.headline} />}
			aside={
				<Link
					to="/orders"
					className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-body-2-medium text-button-ghost-foreground outline-none transition-colors duration-150 hover:bg-button-ghost-background focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					{view.allLabel}
					<RiArrowRightSLine className="size-4" aria-hidden />
				</Link>
			}
		>
			{view.orders.length === 0 && <CardEmpty description={view.emptyDescription} />}
			{view.orders.length > 0 && (
				<div className="flex-1 overflow-hidden rounded-2xl bg-background-primary-default shadow-card">
					<div
						className={cx(
							ROW_GRID,
							"hidden border-b border-separator-border px-4 py-2.5 text-caption-1-medium text-text-secondary md:grid",
						)}
					>
						<span>{view.columns.order}</span>
						<span>{view.columns.buyer}</span>
						<span className="text-end">{view.columns.total}</span>
						<span>{view.columns.time}</span>
						<span />
					</div>
					<ul>
						{view.orders.map((order) => (
							<li key={order.id} className="border-b border-separator-border last:border-b-0">
								<Link
									to="/orders/$orderId"
									params={{ orderId: order.id }}
									className={cx(
										ROW_GRID,
										"px-4 py-2.5 outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:bg-background-primary-hover",
									)}
								>
									<span className="flex min-w-0 items-center gap-3">
										<span className="size-9 shrink-0 overflow-hidden rounded-xl bg-background-tertiary-default">
											{order.imageUrl && (
												<img
													src={order.imageUrl}
													alt=""
													loading="lazy"
													className="size-full object-cover"
												/>
											)}
										</span>
										<span className="flex min-w-0 flex-col">
											<span className="truncate text-body-medium text-text-primary">
												{order.title}
											</span>
											<span className="truncate text-caption-1-regular text-text-secondary">
												<span className="md:hidden">{order.mobileMeta}</span>
												<span className="hidden md:inline">{order.meta}</span>
											</span>
										</span>
									</span>
									<span className="hidden min-w-0 items-center gap-2 md:flex">
										<span
											className={cx(
												"flex size-7 shrink-0 items-center justify-center rounded-full text-caption-1-medium text-text-primary",
												categoryTint(order.tone),
											)}
										>
											{order.initials}
										</span>
										<span className="truncate text-body-regular text-text-primary">
											{order.buyer}
										</span>
									</span>
									<span className="hidden text-end text-body-medium tabular-nums text-text-primary md:block">
										{order.total}
									</span>
									<span className="hidden truncate text-body-2-regular text-text-secondary md:block">
										{order.time}
									</span>
									<RiArrowRightSLine className="size-5 text-foreground-icon-tertiary" aria-hidden />
								</Link>
							</li>
						))}
					</ul>
				</div>
			)}
		</ChartCard>
	)
}
