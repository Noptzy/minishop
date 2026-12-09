import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { REVIEW_SORT, storeReviewsQueryOptions, type TReviewSort } from "@web/libs/storefront"
import { toReviewRows } from "@web/routes/_store/produk/_hooks/to-product-detail"

const detailRoute = getRouteApi("/_store/produk/$productId")
const FIRST_PAGE = 1

const RATING_OPTIONS = [5, 4, 3, 2, 1]
const REVIEW_SORT_BY_ID: Record<string, TReviewSort> = {
	[REVIEW_SORT.newest]: REVIEW_SORT.newest,
	[REVIEW_SORT.highest]: REVIEW_SORT.highest,
	[REVIEW_SORT.lowest]: REVIEW_SORT.lowest,
}

export function useProductReviews() {
	const { productId } = detailRoute.useParams()
	const search = detailRoute.useSearch()
	const navigate = detailRoute.useNavigate()
	const reviews = useSuspenseQuery(
		storeReviewsQueryOptions({
			productId,
			rating: search.rating,
			page: search.reviewPage,
			sort: search.reviewSort,
		}),
	)

	return {
		rows: toReviewRows(reviews.data.rows),
		meta: reviews.data.meta,
		rating: search.rating,
		filterChips: [
			{ id: "all", label: m.store_review_filter_all() },
			...RATING_OPTIONS.map((rating) => ({
				id: String(rating),
				label: m.store_review_filter_stars({ stars: rating }),
			})),
		],
		selectedChip: search.rating === undefined ? "all" : String(search.rating),
		selectChip: (chipId: string) =>
			navigate({
				search: (current) => ({
					...current,
					rating: RATING_OPTIONS.find((rating) => String(rating) === chipId),
					reviewPage: FIRST_PAGE,
				}),
				resetScroll: false,
			}),
		sortChips: [
			{ id: REVIEW_SORT.newest, label: m.store_review_sort_newest() },
			{ id: REVIEW_SORT.highest, label: m.store_review_sort_highest() },
			{ id: REVIEW_SORT.lowest, label: m.store_review_sort_lowest() },
		],
		selectedSort: search.reviewSort,
		selectSort: (chipId: string) =>
			navigate({
				search: (current) => ({
					...current,
					reviewSort: REVIEW_SORT_BY_ID[chipId] ?? REVIEW_SORT.newest,
					reviewPage: FIRST_PAGE,
				}),
				resetScroll: false,
			}),
		setPage: (reviewPage: number) =>
			navigate({ search: (current) => ({ ...current, reviewPage }), resetScroll: false }),
		emptyLabel:
			search.rating === undefined ? m.store_reviews_empty() : m.store_reviews_empty_filtered(),
	}
}
