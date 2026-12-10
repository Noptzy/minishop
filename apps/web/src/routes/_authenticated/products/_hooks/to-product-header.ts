import { m } from "@web/libs/paraglide"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import { formatDate, formatNumber, formatRating, formatRupiah } from "@web/utils"

export const FACT_TONE = {
	neutral: "neutral",
	warning: "warning",
	danger: "danger",
} as const

export type TFactTone = (typeof FACT_TONE)[keyof typeof FACT_TONE]

export type TProductFact = {
	id: string
	label: string
	value: string
	note: string
	tone: TFactTone
}

export type TProductHeader = {
	id: string
	name: string
	categoryName: string
	imageUrl: string | undefined
	photos: { id: string; url: string; alt: string }[]
	facts: TProductFact[]
	isDeleted: boolean
	deletedNote: string
	datesLabel: string
}

function stockFact(stock: number): TProductFact {
	const value = m.product_stock_value({ stock: formatNumber(stock) })

	if (stock === 0) {
		return {
			id: "stock",
			label: m.product_fact_stock(),
			value,
			note: m.product_out_of_stock(),
			tone: FACT_TONE.danger,
		}
	}
	if (stock <= PRODUCT_LIMIT.lowStock) {
		return {
			id: "stock",
			label: m.product_fact_stock(),
			value,
			note: m.product_low_stock(),
			tone: FACT_TONE.warning,
		}
	}
	return {
		id: "stock",
		label: m.product_fact_stock(),
		value,
		note: m.product_fact_stock_safe(),
		tone: FACT_TONE.neutral,
	}
}

function ratingFact(product: TProduct): TProductFact {
	if (product.ratingCount === 0 || product.ratingAverage === null) {
		return {
			id: "rating",
			label: m.product_fact_rating(),
			value: m.product_fact_rating_none(),
			note: m.product_fact_rating_none_note(),
			tone: FACT_TONE.neutral,
		}
	}
	return {
		id: "rating",
		label: m.product_fact_rating(),
		value: formatRating(product.ratingAverage),
		note: m.product_fact_rating_note({ count: formatNumber(product.ratingCount) }),
		tone: FACT_TONE.neutral,
	}
}

export function toProductHeader(product: TProduct): TProductHeader {
	const isDeleted = Boolean(product.deletedAt)

	return {
		id: product.id,
		name: product.name,
		categoryName: product.category?.name ?? m.product_no_category(),
		imageUrl: product.imageUrls[0],
		photos: product.imageUrls.map((url, index) => ({
			id: `${index}-${url}`,
			url,
			alt: m.product_photo_alt({ name: product.name, position: index + 1 }),
		})),
		facts: [
			{
				id: "price",
				label: m.product_fact_price(),
				value: formatRupiah(product.price),
				note: m.product_fact_price_note(),
				tone: FACT_TONE.neutral,
			},
			stockFact(product.stock),
			{
				id: "sold",
				label: m.product_fact_sold(),
				value: m.product_stock_value({ stock: formatNumber(product.soldCount) }),
				note: m.product_fact_sold_note(),
				tone: FACT_TONE.neutral,
			},
			ratingFact(product),
		],
		isDeleted,
		deletedNote: isDeleted ? m.product_deleted_note({ date: formatDate(product.deletedAt) }) : "",
		datesLabel: m.product_dates({
			created: formatDate(product.createdAt),
			updated: formatDate(product.updatedAt),
		}),
	}
}
