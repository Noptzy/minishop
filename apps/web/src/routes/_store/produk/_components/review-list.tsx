import { RatingStars } from "@web/components/store"
import { EmptyState, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { useProductReviews } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function ReviewList(): ReactElement {
	const view = useProductReviews()

	return (
		<>
			{view.rows.length === 0 && <EmptyState title={view.emptyLabel} />}
			<ul className="flex flex-col divide-y divide-separator-border">
				{view.rows.map((review) => (
					<li key={review.id} className="flex flex-col gap-2 py-5">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Typography variant={TYPOGRAPHY_VARIANT.label}>{review.authorName}</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.caption}>{review.dateLabel}</Typography>
						</div>
						<RatingStars value={review.rating} size="sm" label={review.ratingLabel} />
						{review.comment && (
							<Typography
								variant={TYPOGRAPHY_VARIANT.paragraph}
								className="whitespace-pre-line break-words text-text-primary"
							>
								{review.comment}
							</Typography>
						)}
					</li>
				))}
			</ul>
		</>
	)
}
