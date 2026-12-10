import { useSuspenseInfiniteQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { REVIEW_SORT, REVIEW_SORT_VALUES, type TReviewSort } from "@web/libs/storefront"
import { productReviewsQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { toReviewRow } from "@web/routes/_authenticated/products/_hooks/to-product-reviews"

export function toReviewSort(key: string): TReviewSort {
	return REVIEW_SORT_VALUES.find((sort) => sort === key) ?? REVIEW_SORT.newest
}

export function useProductReviews() {
	const { productId } = productDetailRoute.useParams()
	const search = productDetailRoute.useSearch()
	const navigate = productDetailRoute.useNavigate()
	const reviews = useSuspenseInfiniteQuery(
		productReviewsQueryOptions(productId, { rating: search.rating, sort: search.sort }),
	)
	const rows = reviews.data.pages.flatMap((page) => page.rows).map(toReviewRow)
	const isFiltered = search.rating !== undefined

	return {
		rows,
		title: isFiltered
			? m.product_reviews_list_filtered({ stars: search.rating ?? 0 })
			: m.product_reviews_list_title(),
		sort: search.sort,
		sortOptions: [
			{ id: REVIEW_SORT.newest, label: m.store_review_sort_newest() },
			{ id: REVIEW_SORT.highest, label: m.store_review_sort_highest() },
			{ id: REVIEW_SORT.lowest, label: m.store_review_sort_lowest() },
		],
		selectSort: (optionId: string) =>
			navigate({
				search: (previous) => ({ ...previous, sort: toReviewSort(optionId) }),
				replace: true,
				resetScroll: false,
			}),
		emptyDescription: isFiltered ? m.product_reviews_filtered_empty() : m.product_reviews_empty(),
		hasMore: reviews.hasNextPage,
		isLoadingMore: reviews.isFetchingNextPage,
		loadMore: () => reviews.fetchNextPage(),
		loadMoreLabel: m.product_load_more(),
	}
}
