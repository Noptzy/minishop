import { m } from "@web/libs/paraglide"
import {
	stockStateOf,
	type TRatingBreakdown,
	type TStockState,
	type TStoreProduct,
	type TStoreReview,
} from "@web/libs/storefront"
import { formatCompact, formatDate, formatNumber, formatRating, formatRupiah } from "@web/utils"

export type TBreakdownRow = { stars: number; count: number; percent: number; label: string }

export type TProductDetail = {
	id: string
	name: string
	categoryName: string
	categorySlug: string
	description: string
	priceLabel: string
	images: string[]
	stock: number
	stockState: TStockState
	ratingValue: number | null
	ratingLabel: string
	ratingCount: number
	ratingCountLabel: string
	soldLabel: string
	hasSales: boolean
	breakdown: TBreakdownRow[]
}

export type TReviewRow = {
	id: string
	authorName: string
	rating: number
	ratingLabel: string
	comment: string | null
	dateLabel: string
}

function toBreakdown(rows: TRatingBreakdown[], total: number): TBreakdownRow[] {
	return rows.map((row) => ({
		stars: row.stars,
		count: row.count,
		percent: total === 0 ? 0 : (row.count / total) * 100,
		label: m.store_breakdown_row({ stars: row.stars, count: formatNumber(row.count) }),
	}))
}

export function toProductDetail(product: TStoreProduct): TProductDetail {
	return {
		id: product.id,
		name: product.name,
		categoryName: product.category?.name ?? "",
		categorySlug: product.category?.slug ?? "",
		description: product.description,
		priceLabel: formatRupiah(product.price),
		images: product.imageUrls,
		stock: product.stock,
		stockState: stockStateOf(product.stock),
		ratingValue: product.ratingAverage,
		ratingLabel: product.ratingAverage === null ? "" : formatRating(product.ratingAverage),
		ratingCount: product.ratingCount,
		ratingCountLabel: m.store_reviews_count({ count: formatNumber(product.ratingCount) }),
		soldLabel: m.store_sold({ count: formatCompact(product.soldCount) }),
		hasSales: product.soldCount > 0,
		breakdown: toBreakdown(product.ratingBreakdown ?? [], product.ratingCount),
	}
}

export function toReviewRows(reviews: TStoreReview[]): TReviewRow[] {
	return reviews.map((review) => ({
		id: review.id,
		authorName: review.authorName,
		rating: review.rating,
		ratingLabel: m.store_rating_label({ rating: String(review.rating) }),
		comment: review.comment,
		dateLabel: formatDate(review.createdAt),
	}))
}
