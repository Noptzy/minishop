import { RiShoppingCartFill } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { RatingStars } from "@web/components/store/rating-stars"
import { useAddToCart } from "@web/components/store/use-add-to-cart"
import { Button } from "@web/components/ui"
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
			<div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-background-secondary-default">
				<Link
					to="/produk/$productId"
					params={{ productId: props.card.id }}
					className="store-ring absolute inset-0 block outline-none"
					aria-label={props.card.name}
				>
					{props.card.imageUrl && (
						<img
							src={props.card.imageUrl}
							alt=""
							width={480}
							height={600}
							loading="lazy"
							className="absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out group-hover:opacity-0"
						/>
					)}
					{props.card.hoverImageUrl && (
						<img
							src={props.card.hoverImageUrl}
							alt=""
							width={480}
							height={600}
							loading="lazy"
							className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
						/>
					)}
				</Link>
				{props.card.stockState !== STOCK_STATE.available && (
					<span className="pointer-events-none absolute start-3 bottom-3 rounded-full bg-background-primary-default px-3 py-1 text-caption-1-medium text-text-primary">
						{props.card.stockLabel}
					</span>
				)}
				{!isOut && (
					<Button
						variant="secondary"
						size="small"
						iconOnly
						leadingIcon={RiShoppingCartFill}
						aria-label={m.store_add_named({ name: props.card.name })}
						onClick={() => view.add(props.card)}
						className="absolute bottom-3 end-3 rounded-full opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
					/>
				)}
			</div>
			<div className="flex min-w-0 flex-col gap-1 px-1">
				<span className="truncate text-caption-1-medium text-text-tertiary">
					{props.card.categoryName}
				</span>
				<Link
					to="/produk/$productId"
					params={{ productId: props.card.id }}
					className="store-ring line-clamp-2 min-h-11 rounded-md text-body-semibold text-text-primary outline-none"
				>
					{props.card.name}
				</Link>
				{props.card.ratingValue !== null && (
					<span className="flex items-center gap-1.5">
						<RatingStars
							value={props.card.ratingValue}
							label={m.store_rating_label({ rating: props.card.ratingLabel })}
							size="sm"
						/>
						<span className="text-caption-1-regular tabular-nums text-text-tertiary">
							({props.card.ratingCountLabel})
						</span>
					</span>
				)}
				<p className="text-body-semibold tabular-nums text-text-primary">{props.card.priceLabel}</p>
			</div>
		</article>
	)
}
