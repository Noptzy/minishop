import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { toApiFilters } from "@web/libs/storefront/catalog-filters"
import { ALL_CATEGORIES, type TCatalogSearch, toApiSort } from "@web/libs/storefront/catalog-search"
import { REVIEW_SORT, toReviewSortQuery } from "@web/libs/storefront/review-sort"
import { storeKeys, type TReviewQuery } from "@web/libs/storefront/storefront-keys"
import type {
	TStoreCategory,
	TStoreOrder,
	TStoreProduct,
	TStoreReview,
} from "@web/libs/storefront/storefront-types"

const CATEGORY_PAGE_SIZE = "100"
const REVIEW_PAGE_SIZE = "10"

type TCatalogPageSize = 10 | 20 | 50 | 100
type TProductListOptions = { pageSize?: TCatalogPageSize }

const DEFAULT_CATALOG_PAGE_SIZE: TCatalogPageSize = 20

export function storeProductListQueryOptions(
	search: TCatalogSearch,
	options: TProductListOptions = {},
) {
	const pageSize = options.pageSize ?? DEFAULT_CATALOG_PAGE_SIZE

	return queryOptions({
		queryKey: storeKeys.productList(search, pageSize),
		queryFn: async () =>
			unwrapPage<TStoreProduct>(
				await api.GET("/v1/products", {
					params: {
						query: {
							page: search.page,
							pageSize: String(pageSize) as "10" | "20" | "50" | "100",
							q: search.q === "" ? undefined : search.q,
							category: search.category === ALL_CATEGORIES ? undefined : search.category,
							...toApiSort(search.sort),
							...toApiFilters(search),
						},
					},
				}),
				m.store_products_load_failed(),
			),
		placeholderData: keepPreviousData,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function storeProductQueryOptions(productId: string) {
	return queryOptions({
		queryKey: storeKeys.product(productId),
		queryFn: async () =>
			unwrap<TStoreProduct>(
				await api.GET("/v1/products/{product}", { params: { path: { product: productId } } }),
				m.store_product_load_failed(),
			),
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function storeCategoriesQueryOptions() {
	return queryOptions({
		queryKey: storeKeys.categories(),
		queryFn: async () =>
			unwrapPage<TStoreCategory>(
				await api.GET("/v1/categories", {
					params: { query: { pageSize: CATEGORY_PAGE_SIZE, sort: "name", order: "asc" } },
				}),
				m.categories_load_failed(),
			),
		select: (page) => page.rows,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function storeReviewsQueryOptions(query: TReviewQuery) {
	return queryOptions({
		queryKey: storeKeys.reviews(query),
		queryFn: async () =>
			unwrapPage<TStoreReview>(
				await api.GET("/v1/reviews", {
					params: {
						query: {
							page: query.page,
							pageSize: REVIEW_PAGE_SIZE,
							productId: query.productId,
							rating: query.rating,
							...toReviewSortQuery(query.sort ?? REVIEW_SORT.newest),
						},
					},
				}),
				m.store_reviews_load_failed(),
			),
		placeholderData: keepPreviousData,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function storeOrderQueryOptions(orderId: string) {
	return queryOptions({
		queryKey: storeKeys.order(orderId),
		queryFn: async () =>
			unwrap<TStoreOrder>(
				await api.GET("/v1/orders/{order}", { params: { path: { order: orderId } } }),
				m.order_load_failed(),
			),
		staleTime: QUERY_STALE_TIME_MS,
	})
}
