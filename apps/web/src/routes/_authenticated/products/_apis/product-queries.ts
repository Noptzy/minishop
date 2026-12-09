import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { api, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
import {
	type TCategory,
	type TProduct,
	type TProductListSearch,
	toProductListQuery,
} from "@web/routes/_authenticated/products/_schema"

const CATEGORY_PAGE_SIZE = "100"

export function productListQueryOptions(search: TProductListSearch) {
	return queryOptions({
		queryKey: productKeys.list(search),
		queryFn: async () =>
			unwrapPage<TProduct>(
				await api.GET("/v1/admin/products", { params: { query: toProductListQuery(search) } }),
				m.products_load_failed(),
			),
		placeholderData: keepPreviousData,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function categoryListQueryOptions() {
	return queryOptions({
		queryKey: productKeys.categories(),
		queryFn: async () =>
			unwrapPage<TCategory>(
				await api.GET("/v1/categories", {
					params: { query: { pageSize: CATEGORY_PAGE_SIZE, sort: "name", order: "asc" } },
				}),
				m.categories_load_failed(),
			),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
