import { infiniteQueryOptions } from "@tanstack/react-query"
import { api, type TPage, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { toReviewSortQuery } from "@web/libs/storefront"
import type { TAuditLog } from "@web/routes/_authenticated/audit/_schema"
import type { TOrder } from "@web/routes/_authenticated/orders/_schema"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
import { PRODUCT_ACTIVITY_PAGE_SIZE } from "@web/routes/_authenticated/products/_constants"
import type {
	TProductReview,
	TProductReviewFilter,
} from "@web/routes/_authenticated/products/_schema"

const FIRST_PAGE = 1

export function nextPageOf<TItem>(last: TPage<TItem>): number | undefined {
	return last.meta.hasNext ? last.meta.page + 1 : undefined
}

export function productReviewsQueryOptions(productId: string, filter: TProductReviewFilter) {
	return infiniteQueryOptions({
		queryKey: productKeys.reviews(productId, filter),
		queryFn: async ({ pageParam }) =>
			unwrapPage<TProductReview>(
				await api.GET("/v1/reviews", {
					params: {
						query: {
							productId,
							page: pageParam,
							pageSize: PRODUCT_ACTIVITY_PAGE_SIZE,
							rating: filter.rating,
							...toReviewSortQuery(filter.sort),
						},
					},
				}),
				m.product_reviews_load_failed(),
			),
		initialPageParam: FIRST_PAGE,
		getNextPageParam: nextPageOf,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function productOrdersQueryOptions(productId: string) {
	return infiniteQueryOptions({
		queryKey: productKeys.orders(productId),
		queryFn: async ({ pageParam }) =>
			unwrapPage<TOrder>(
				await api.GET("/v1/admin/orders", {
					params: {
						query: {
							productId,
							page: pageParam,
							pageSize: PRODUCT_ACTIVITY_PAGE_SIZE,
							sort: "createdAt",
							order: "desc",
							range: "all",
						},
					},
				}),
				m.product_orders_load_failed(),
			),
		initialPageParam: FIRST_PAGE,
		getNextPageParam: nextPageOf,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function productHistoryQueryOptions(productId: string) {
	return infiniteQueryOptions({
		queryKey: productKeys.history(productId),
		queryFn: async ({ pageParam }) =>
			unwrapPage<TAuditLog>(
				await api.GET("/v1/admin/audit-logs", {
					params: {
						query: {
							entityType: "product",
							entityId: productId,
							page: pageParam,
							pageSize: PRODUCT_ACTIVITY_PAGE_SIZE,
							sort: "createdAt",
							order: "desc",
							range: "all",
						},
					},
				}),
				m.product_history_load_failed(),
			),
		initialPageParam: FIRST_PAGE,
		getNextPageParam: nextPageOf,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
