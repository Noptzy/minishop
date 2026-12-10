import { m } from "@web/libs/paraglide"
import type { TStoreProduct } from "@web/libs/storefront/storefront-types"
import { formatCompact, formatRating, formatRupiah } from "@web/utils"

const LOW_STOCK_AT = 5

export const STOCK_STATE = { available: "available", low: "low", out: "out" } as const
export type TStockState = (typeof STOCK_STATE)[keyof typeof STOCK_STATE]

export type TProductCard = {
	id: string
	name: string
	categoryName: string
	priceLabel: string
	imageUrl: string | undefined
	hoverImageUrl: string | undefined
	ratingValue: number | null
	ratingLabel: string
	ratingCountLabel: string
	soldLabel: string
	hasSales: boolean
	stock: number
	stockState: TStockState
	stockLabel: string
}

export function stockStateOf(stock: number): TStockState {
	if (stock <= 0) return STOCK_STATE.out
	return stock <= LOW_STOCK_AT ? STOCK_STATE.low : STOCK_STATE.available
}

function stockLabelOf(state: TStockState, stock: number): string {
	if (state === STOCK_STATE.out) return m.store_stock_out()
	if (state === STOCK_STATE.low) return m.store_stock_low({ stock })
	return m.store_stock_available()
}

export function toProductCard(product: TStoreProduct): TProductCard {
	const [imageUrl, hoverImageUrl] = product.imageUrls
	const state = stockStateOf(product.stock)

	return {
		id: product.id,
		name: product.name,
		categoryName: product.category?.name ?? "",
		priceLabel: formatRupiah(product.price),
		imageUrl,
		hoverImageUrl,
		ratingValue: product.ratingAverage,
		ratingLabel: product.ratingAverage === null ? "" : formatRating(product.ratingAverage),
		ratingCountLabel: m.store_rating_count({ count: formatCompact(product.ratingCount) }),
		soldLabel: m.store_sold({ count: formatCompact(product.soldCount) }),
		hasSales: product.soldCount > 0,
		stock: product.stock,
		stockState: state,
		stockLabel: stockLabelOf(state, product.stock),
	}
}
