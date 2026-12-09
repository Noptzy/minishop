import { RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { EmptyState, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { CartLineItem } from "@web/routes/_store/keranjang/_components/cart-line-item"
import { CheckoutForm } from "@web/routes/_store/keranjang/_components/checkout-form"
import { useCartLines } from "@web/routes/_store/keranjang/_hooks"
import type { ReactElement } from "react"

export function CartPage(): ReactElement {
	const view = useCartLines()

	return (
		<div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
			<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title}>
				{m.store_cart_title()}
			</Typography>
			{view.isEmpty && (
				<EmptyState
					title={m.store_cart_empty_title()}
					description={m.store_cart_empty_description()}
					action={
						<Link
							to="/produk"
							search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
							className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-600 px-4 text-body-medium text-text-white hover:bg-accent-700"
						>
							<RiShoppingBag3Line className="size-5" aria-hidden />
							{m.store_cart_start()}
						</Link>
					}
				/>
			)}
			{!view.isEmpty && (
				<div className="grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
					<ul className="flex flex-col divide-y divide-separator-border border-y border-separator-border">
						{view.lines.map((line) => (
							<CartLineItem
								key={line.productId}
								line={line}
								onQuantity={view.changeQuantity}
								onFit={view.fitToStock}
								onRemove={view.remove}
							/>
						))}
					</ul>
					<aside className="flex flex-col gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-6 lg:sticky lg:top-24">
						<div className="flex items-center justify-between gap-3">
							<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>
								{m.store_cart_total_items({ count: view.totals.itemCount })}
							</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.title} className="tabular-nums">
								{view.totals.subtotalLabel}
							</Typography>
						</div>
						<CheckoutForm />
					</aside>
				</div>
			)}
		</div>
	)
}
