import type { TMovingCard } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import {
	ALL_CATEGORIES,
	bannerFor,
	type TProductCard,
	type TStoreCategory,
	type TStoreProduct,
	type TStoreReview,
	toProductCard,
} from "@web/libs/storefront"
import { formatNumber, formatRupiah } from "@web/utils"

const HERO_SLIDES = 4
const HERO_TILES = 4
const CATEGORY_THUMBS = 2
const MIN_COMMENT_LENGTH = 1

export type TCategoryThumb = { id: string; name: string; imageUrl: string; priceLabel: string }

export type TCategoryTile = {
	id: string
	slug: string
	name: string
	imageUrl: string | undefined
	thumbs: TCategoryThumb[]
}

export type THeroMedia = { imageUrl?: string; videoUrl?: string; posterUrl?: string }

const PROMO_SLIDE_ID = "promo"

export const HERO_MEDIA: Readonly<Record<string, THeroMedia>> = {
	promo: { videoUrl: "/store/hero/promo.mp4", posterUrl: "/store/hero/promo.webp" },
	elektronik: { videoUrl: "/store/hero/elektronik.mp4", posterUrl: "/store/hero/elektronik.webp" },
	fashion: { videoUrl: "/store/hero/fashion.mp4", posterUrl: "/store/hero/fashion.webp" },
	olahraga: { imageUrl: bannerFor("olahraga", 1) },
	"rumah-tangga": { imageUrl: bannerFor("rumah-tangga", 1) },
}

export function isBannerSlide(slide: THeroSlide): boolean {
	return slide.media?.imageUrl !== undefined && slide.media.videoUrl === undefined
}

export type THeroSlide = {
	id: string
	slug: string
	name: string
	countLabel: string
	cards: TProductCard[]
	media: THeroMedia | undefined
	fallbackImageUrl: string | undefined
}

function inStockFirst(products: TStoreProduct[]): TStoreProduct[] {
	return [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))
}

function toPromoSlide(
	products: TStoreProduct[],
	media: Readonly<Record<string, THeroMedia>>,
): THeroSlide[] {
	const promo = media[PROMO_SLIDE_ID]
	const cards = inStockFirst(products.filter((product) => product.imageUrls.length > 0))
		.slice(0, HERO_TILES)
		.map(toProductCard)
	if (promo === undefined || cards.length === 0) return []
	return [
		{
			id: PROMO_SLIDE_ID,
			slug: ALL_CATEGORIES,
			name: m.store_hero_promo_title(),
			countLabel: m.store_hero_count({ count: formatNumber(products.length) }),
			cards,
			media: promo,
			fallbackImageUrl: cards[0]?.imageUrl,
		},
	]
}

export function toHeroSlides(
	categories: TStoreCategory[],
	products: TStoreProduct[],
	media: Readonly<Record<string, THeroMedia>> = HERO_MEDIA,
): THeroSlide[] {
	return [...toPromoSlide(products, media), ...toCategorySlides(categories, products, media)]
}

function toCategorySlides(
	categories: TStoreCategory[],
	products: TStoreProduct[],
	media: Readonly<Record<string, THeroMedia>>,
): THeroSlide[] {
	return categories
		.map((category) => {
			const own = products.filter(
				(product) => product.category?.id === category.id && product.imageUrls.length > 0,
			)
			const cards = inStockFirst(own).slice(0, HERO_TILES).map(toProductCard)
			return {
				id: category.id,
				slug: category.slug,
				name: category.name,
				countLabel: m.store_hero_count({ count: formatNumber(own.length) }),
				cards,
				media: media[category.slug],
				fallbackImageUrl: cards[0]?.imageUrl,
			}
		})
		.filter((slide) => slide.cards.length > 0)
		.slice(0, HERO_SLIDES)
}

function toThumb(product: TStoreProduct): TCategoryThumb[] {
	const [imageUrl] = product.imageUrls
	if (imageUrl === undefined) return []
	return [{ id: product.id, name: product.name, imageUrl, priceLabel: formatRupiah(product.price) }]
}

export function toCategoryTiles(
	categories: TStoreCategory[],
	products: TStoreProduct[],
): TCategoryTile[] {
	return categories.map((category) => {
		const own = products.filter((product) => product.category?.id === category.id)
		return {
			id: category.id,
			slug: category.slug,
			name: category.name,
			imageUrl: own[0]?.imageUrls[0],
			thumbs: own.slice(1).flatMap(toThumb).slice(0, CATEGORY_THUMBS),
		}
	})
}

export type TMarqueeWord = { key: string; slug: string; name: string }

const MIN_MARQUEE_WORDS = 6

export function toMarqueeWords(tiles: TCategoryTile[]): TMarqueeWord[] {
	if (tiles.length === 0) return []
	const rounds = Math.ceil(MIN_MARQUEE_WORDS / tiles.length)
	return Array.from({ length: rounds }, (_, round) =>
		tiles.map((tile) => ({ key: `${tile.id}-${round}`, slug: tile.slug, name: tile.name })),
	).flat()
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
