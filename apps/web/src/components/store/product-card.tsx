import { RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { ProductMeta } from "@web/components/store/product-meta"
import { useAddToCart } from "@web/components/store/use-add-to-cart"
import { Button, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { STOCK_STATE, type TProductCard } from "@web/libs/storefront"
import type { ReactElement } from "react"

type TProductCardProps = {
	card: TProductCard
}

export function ProductCard(props: TProductCardProps): ReactElement {
	const view = useAddToCart()
	const isOut = props.card.stockState === STOCK_STATE.out

	return (
		<article className="group flex min-w-0 flex-col gap-3">
			<div className="relative overflow-hidden rounded-2xl bg-background-secondary-default">
				<Link
					to="/produk/$productId"
					params={{ productId: props.card.id }}
					className="block aspect-[4/5] outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					aria-label={props.card.name}
				>
					{props.card.imageUrl && (
						<img
							src={props.card.imageUrl}
							alt=""
							width={480}
							height={600}
							loading="lazy"
							className="absolute inset-0 size-full object-cover transition-opacity duration-300 group-hover:opacity-0"
						/>
					)}
					{props.card.hoverImageUrl && (
						<img
							src={props.card.hoverImageUrl}
							alt=""
							width={480}
							height={600}
							loading="lazy"
							className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
						/>
					)}
				</Link>
				{props.card.stockState !== STOCK_STATE.available && (
					<Typography
						as="span"
						variant={TYPOGRAPHY_VARIANT.caption}
						className="absolute start-3 top-3 rounded-md bg-background-primary-default px-2 py-1 text-text-primary"
					>
						{props.card.stockLabel}
					</Typography>
				)}
				{!isOut && (
					<Button
						variant="secondary"
						size="small"
						iconOnly
						leadingIcon={RiShoppingBag3Line}
						aria-label={m.store_add_named({ name: props.card.name })}
						onClick={() => view.add(props.card)}
						className="absolute bottom-3 end-3"
					/>
				)}
			</div>
			<div className="flex min-w-0 flex-col gap-1">
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{props.card.categoryName}</Typography>
				<Link
					to="/produk/$productId"
					params={{ productId: props.card.id }}
					className="line-clamp-2 text-body-medium text-text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					{props.card.name}
				</Link>
				<Typography variant={TYPOGRAPHY_VARIANT.section} className="tabular-nums">
					{props.card.priceLabel}
				</Typography>
				<ProductMeta card={props.card} />
			</div>
		</article>
	)
}
