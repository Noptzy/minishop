import { Link } from "@tanstack/react-router"
import { RatingStars } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function ProductSummary(): ReactElement {
	const view = useProductDetail()
	const detail = view.detail
	const hasRating = detail.ratingValue !== null

	return (
		<div className="flex flex-col gap-5">
			<div className="flex flex-col gap-2">
				<Link
					to="/produk"
					search={{ page: 1, q: "", category: detail.categorySlug, sort: "createdAt:desc" }}
					className="self-start text-body-medium text-accent-700 hover:underline dark:text-accent-300"
				>
					{detail.categoryName}
				</Link>
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title} className="text-3xl">
					{detail.name}
				</Typography>
			</div>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
				{hasRating && (
					<a
						href="#ulasan"
						className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						<RatingStars
							value={detail.ratingValue}
							label={m.store_rating_label({ rating: detail.ratingLabel })}
						/>
						<Typography as="span" variant={TYPOGRAPHY_VARIANT.label} className="tabular-nums">
							{detail.ratingLabel}
						</Typography>
						<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption}>
							({detail.ratingCountLabel})
						</Typography>
					</a>
				)}
				{!hasRating && (
					<Typography variant={TYPOGRAPHY_VARIANT.caption}>{m.store_no_reviews()}</Typography>
				)}
				{detail.hasSales && (
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="tabular-nums">
						· {detail.soldLabel}
					</Typography>
				)}
			</div>
			<Typography variant={TYPOGRAPHY_VARIANT.title} className="text-4xl tabular-nums">
				{detail.priceLabel}
			</Typography>
			<Typography
				variant={TYPOGRAPHY_VARIANT.paragraph}
				className="whitespace-pre-line text-text-primary"
			>
				{detail.description}
			</Typography>
		</div>
	)
}
