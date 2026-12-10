import { Link } from "@tanstack/react-router"
import { RatingStars } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function ProductSummary(): ReactElement {
	const view = useProductDetail()
	const detail = view.detail
	const hasRating = detail.ratingValue !== null

	return (
		<div className="flex flex-col gap-4">
			<Link
				to="/produk"
				search={{ page: 1, q: "", category: detail.categorySlug, sort: "createdAt:desc" }}
				className="store-ring self-start rounded-md text-body-medium text-text-secondary outline-none hover:text-text-primary"
			>
				{detail.categoryName}
			</Link>
			<h1 className="text-title-1-semibold tracking-tight text-text-primary">{detail.name}</h1>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
				{hasRating ? (
					<a href="#ulasan" className="store-ring flex items-center gap-2 rounded-md outline-none">
						<RatingStars
							value={detail.ratingValue}
							label={m.store_rating_label({ rating: detail.ratingLabel })}
						/>
						<span className="text-body-medium tabular-nums text-text-primary underline underline-offset-2">
							{detail.ratingCountLabel}
						</span>
					</a>
				) : (
					<span className="text-caption-1-regular text-text-tertiary">{m.store_no_reviews()}</span>
				)}
				{detail.hasSales && (
					<span className="rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium tabular-nums text-text-primary">
						{detail.soldLabel}
					</span>
				)}
			</div>
			<p className="text-title-1-semibold tabular-nums text-text-primary">{detail.priceLabel}</p>
		</div>
	)
}
