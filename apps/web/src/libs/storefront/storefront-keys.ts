import type { TCatalogSearch } from "@web/libs/storefront/catalog-search"
import type { TReviewSort } from "@web/libs/storefront/review-sort"

export type TReviewQuery = {
	productId?: string
	rating?: number
	page: number
	sort?: TReviewSort
}

export const storeKeys = {
	all: ["store"] as const,
	products: () => [...storeKeys.all, "products"] as const,
	productList: (search: TCatalogSearch, pageSize: number) =>
		[...storeKeys.products(), "list", search, pageSize] as const,
	product: (productId: string) => [...storeKeys.products(), "detail", productId] as const,
	categories: () => [...storeKeys.all, "categories"] as const,
	reviews: (query: TReviewQuery) => [...storeKeys.all, "reviews", query] as const,
	reviewsRoot: () => [...storeKeys.all, "reviews"] as const,
	order: (orderId: string) => [...storeKeys.all, "order", orderId] as const,
	placeOrder: () => [...storeKeys.all, "place-order"] as const,
	submitReview: (productId: string) => [...storeKeys.all, "submit-review", productId] as const,
}
