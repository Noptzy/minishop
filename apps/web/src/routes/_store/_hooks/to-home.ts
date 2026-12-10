import type { TMovingCard } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import {
	type TProductCard,
	type TStoreCategory,
	type TStoreProduct,
	type TStoreReview,
	toProductCard,
} from "@web/libs/storefront"

const HERO_CARDS = 3
const MIN_COMMENT_LENGTH = 1

export type TCategoryTile = {
	id: string
	slug: string
	name: string
	imageUrl: string | undefined
	isLarge: boolean
	isWide: boolean
}

export function toHeroCards(products: TStoreProduct[]): TProductCard[] {
	return products
		.filter((product) => product.imageUrls.length > 0 && product.stock > 0)
		.slice(0, HERO_CARDS)
		.map(toProductCard)
}

export function toCategoryTiles(
	categories: TStoreCategory[],
	products: TStoreProduct[],
): TCategoryTile[] {
	return categories.map((category, index) => ({
		id: category.id,
		slug: category.slug,
		name: category.name,
		imageUrl: products.find((product) => product.category?.id === category.id)?.imageUrls[0],
		isLarge: index === 0,
		isWide: index === categories.length - 1 && index > 0 && (categories.length - 1) % 2 === 1,
	}))
}

export function toReviewCards(reviews: TStoreReview[]): TMovingCard[] {
	return reviews
		.filter((review) => (review.comment ?? "").trim().length >= MIN_COMMENT_LENGTH)
		.map((review) => ({
			id: review.id,
			productId: review.productId,
			quote: review.comment ?? "",
			author: review.authorName,
			productName: review.productName ?? m.store_review_product_fallback(),
			rating: review.rating,
		}))
}
