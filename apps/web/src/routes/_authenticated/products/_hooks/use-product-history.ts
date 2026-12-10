import { useSuspenseInfiniteQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { productHistoryQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { toProductHistoryRow } from "@web/routes/_authenticated/products/_hooks/to-product-activity"

export function useProductHistory() {
	const { productId } = productDetailRoute.useParams()
	const history = useSuspenseInfiniteQuery(productHistoryQueryOptions(productId))
	const now = new Date()

	return {
		rows: history.data.pages
			.flatMap((page) => page.rows)
			.map((log) => toProductHistoryRow(log, now)),
		title: m.product_history_title(),
		caption: m.product_history_caption(),
		emptyDescription: m.product_history_empty(),
		hasMore: history.hasNextPage,
		isLoadingMore: history.isFetchingNextPage,
		loadMore: () => history.fetchNextPage(),
		loadMoreLabel: m.product_load_more(),
	}
}
