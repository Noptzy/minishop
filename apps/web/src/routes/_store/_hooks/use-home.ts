import { useSuspenseQuery } from "@tanstack/react-query"
import {
	ALL_CATEGORIES,
	CATALOG_SORT,
	storeCategoriesQueryOptions,
	storeProductListQueryOptions,
	storeReviewsQueryOptions,
	toProductCard,
} from "@web/libs/storefront"
import {
	toCategoryTiles,
	toHeroSlides,
	toMarqueeWords,
	toReviewCards,
} from "@web/routes/_store/_hooks/to-home"

export const HOME_BEST_SELLING_SEARCH = {
	page: 1,
	q: "",
	category: ALL_CATEGORIES,
	sort: CATALOG_SORT.bestSelling,
} as const

export function homeProductsQuery() {
	return storeProductListQueryOptions(HOME_BEST_SELLING_SEARCH, { pageSize: 50 })
}

export function homeReviewsQuery() {
	return storeReviewsQueryOptions({ page: 1 })
}

export function useHome() {
	const products = useSuspenseQuery(homeProductsQuery())
	const categories = useSuspenseQuery(storeCategoriesQueryOptions())
	const reviews = useSuspenseQuery(homeReviewsQuery())
	const rows = products.data.rows
	const categoryTiles = toCategoryTiles(categories.data, rows)

	return {
		marqueeWords: toMarqueeWords(categoryTiles),
		heroSlides: toHeroSlides(categories.data, rows),
		bestSellers: rows.slice(0, 10).map(toProductCard),
		categoryTiles,
		reviewCards: toReviewCards(reviews.data.rows),
		hasProducts: rows.length > 0,
		bestSellingSearch: HOME_BEST_SELLING_SEARCH,
	}
}
