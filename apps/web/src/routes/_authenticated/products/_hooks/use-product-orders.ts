import { useSuspenseInfiniteQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { productOrdersQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { toProductOrderRow } from "@web/routes/_authenticated/products/_hooks/to-product-activity"

export function useProductOrders() {
	const { productId } = productDetailRoute.useParams()
	const orders = useSuspenseInfiniteQuery(productOrdersQueryOptions(productId))
	const now = new Date()

	return {
		rows: orders.data.pages
			.flatMap((page) => page.rows)
			.map((order) => toProductOrderRow(order, now)),
		title: m.product_orders_title(),
		caption: m.product_orders_caption(),
		emptyDescription: m.product_orders_empty(),
		hasMore: orders.hasNextPage,
		isLoadingMore: orders.isFetchingNextPage,
		loadMore: () => orders.fetchNextPage(),
		loadMoreLabel: m.product_load_more(),
		openLabel: (code: string) => m.product_order_open({ code }),
	}
}
