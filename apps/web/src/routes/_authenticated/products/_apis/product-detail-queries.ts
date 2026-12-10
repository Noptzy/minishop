import { queryOptions } from "@tanstack/react-query"
import { api, unwrap } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { TDashboardRange } from "@web/routes/_authenticated/dashboard/_constants"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
import type { TProduct, TProductInsights } from "@web/routes/_authenticated/products/_schema"

export function adminProductQueryOptions(productId: string) {
	return queryOptions({
		queryKey: productKeys.detail(productId),
		queryFn: async () =>
			unwrap<TProduct>(
				await api.GET("/v1/admin/products/{product}", {
					params: { path: { product: productId } },
				}),
				m.product_load_failed(),
			),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function productInsightsQueryOptions(productId: string, range: TDashboardRange) {
	return queryOptions({
		queryKey: productKeys.insights(productId, range),
		queryFn: async () =>
			unwrap<TProductInsights>(
				await api.GET("/v1/admin/products/{product}/insights", {
					params: { path: { product: productId }, query: { range } },
				}),
				m.product_insights_load_failed(),
			),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
