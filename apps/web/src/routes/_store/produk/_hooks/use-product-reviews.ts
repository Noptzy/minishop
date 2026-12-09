import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { storeReviewsQueryOptions } from "@web/libs/storefront"
import { toReviewRows } from "@web/routes/_store/produk/_hooks/to-product-detail"

const detailRoute = getRouteApi("/_store/produk/$productId")
const FIRST_PAGE = 1

const RATING_OPTIONS = [5, 4, 3, 2, 1]

export function useProductReviews() {
	const { productId } = detailRoute.useParams()
	const search = detailRoute.useSearch()
	const navigate = detailRoute.useNavigate()
	const reviews = useSuspenseQuery(
		storeReviewsQueryOptions({ productId, rating: search.rating, page: search.reviewPage }),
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
		setPage: (reviewPage: number) =>
			navigate({ search: (current) => ({ ...current, reviewPage }), resetScroll: false }),
		emptyLabel:
			search.rating === undefined ? m.store_reviews_empty() : m.store_reviews_empty_filtered(),
	}
}
