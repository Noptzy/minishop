import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { orderKeys } from "@web/routes/_authenticated/orders/_apis/order-keys"
import {
	type TOrder,
	type TOrderListSearch,
	toOrderListQuery,
} from "@web/routes/_authenticated/orders/_schema"

export function orderListQueryOptions(search: TOrderListSearch) {
	return queryOptions({
		queryKey: orderKeys.list(search),
		queryFn: async () =>
			unwrapPage<TOrder>(
				await api.GET("/v1/admin/orders", { params: { query: toOrderListQuery(search) } }),
				m.orders_load_failed(),
			),
		placeholderData: keepPreviousData,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function orderDetailQueryOptions(orderId: string) {
	return queryOptions({
		queryKey: orderKeys.detail(orderId),
		queryFn: async () =>
			unwrap<TOrder>(
				await api.GET("/v1/admin/orders/{order}", { params: { path: { order: orderId } } }),
				m.order_load_failed(),
			),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
