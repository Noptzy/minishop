import { m } from "@web/libs/paraglide"
import { toneOfName } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { RATING_LEVELS } from "@web/routes/_authenticated/products/_constants"
import type { TProduct, TProductReview } from "@web/routes/_authenticated/products/_schema"
import { formatDate, formatNumber, formatRating, toInitials } from "@web/utils"

const PERCENT = 100

export type TRatingBar = {
	id: string
	stars: number
	countLabel: string
	widthPercent: number
	isActive: boolean
	actionLabel: string
}

export type TReviewSummary = {
	averageLabel: string
	filledStars: number
	starsLabel: string
	totalLabel: string
	bars: TRatingBar[]
	isEmpty: boolean
}

export type TReviewRow = {
	id: string
	author: string
	initials: string
	tone: number
	rating: number
	ratingLabel: string
	comment: string
	hasComment: boolean
	dateLabel: string
}

export function toReviewSummary(
	product: TProduct,
	activeRating: number | undefined,
): TReviewSummary {
	const countOf = (stars: number) =>
		Math.max(0, product.ratingBreakdown?.find((item) => item.stars === stars)?.count ?? 0)
	const max = Math.max(0, ...RATING_LEVELS.map(countOf))
	const average = product.ratingAverage ?? 0

	return {
		averageLabel: formatRating(average),
		filledStars: Math.min(RATING_LEVELS.length, Math.max(0, Math.round(average))),
		starsLabel: m.dashboard_ratings_stars_label({ average: formatRating(average) }),
		totalLabel: m.dashboard_ratings_from({ count: formatNumber(product.ratingCount) }),
		isEmpty: product.ratingCount === 0,
		bars: RATING_LEVELS.map((stars) => {
			const count = countOf(stars)
			return {
				id: String(stars),
				stars,
				countLabel: formatNumber(count),
				widthPercent: max > 0 ? Math.round((count / max) * PERCENT) : 0,
				isActive: activeRating === stars,
				actionLabel: m.product_reviews_filter_stars({ stars, count: formatNumber(count) }),
			}
		}),
	}
}

export function toReviewRow(review: TProductReview): TReviewRow {
	const comment = review.comment?.trim() ?? ""

	return {
		id: review.id,
		author: review.authorName,
		initials: toInitials(review.authorName),
		tone: toneOfName(review.authorName),
		rating: review.rating,
		ratingLabel: m.product_review_rating({ stars: review.rating }),
		comment: comment === "" ? m.product_review_no_comment() : comment,
		hasComment: comment !== "",
		dateLabel: formatDate(review.createdAt),
	}
}
