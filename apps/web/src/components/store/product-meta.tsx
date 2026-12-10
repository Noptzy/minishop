import { RatingStars } from "@web/components/store/rating-stars"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductCard } from "@web/libs/storefront"
import type { ReactElement } from "react"

type TProductMetaProps = {
	card: TProductCard
}

export function ProductMeta(props: TProductMetaProps): ReactElement {
	const hasRating = props.card.ratingValue !== null

	return (
		<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
			{hasRating && (
				<span className="flex items-center gap-1">
					<RatingStars
						value={props.card.ratingValue}
						size="sm"
						label={m.store_rating_label({ rating: props.card.ratingLabel })}
					/>
					<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
						{props.card.ratingLabel} ({props.card.ratingCountLabel})
					</Typography>
				</span>
			)}
			{!hasRating && (
				<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption}>
					{m.store_no_reviews()}
				</Typography>
			)}
			{props.card.hasSales && (
				<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
					· {props.card.soldLabel}
				</Typography>
			)}
		</div>
	)
}
