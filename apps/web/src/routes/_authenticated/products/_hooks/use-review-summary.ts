import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { adminProductQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { toReviewSummary } from "@web/routes/_authenticated/products/_hooks/to-product-reviews"

export function useReviewSummary() {
	const { productId } = productDetailRoute.useParams()
	const search = productDetailRoute.useSearch()
	const navigate = productDetailRoute.useNavigate()
	const product = useSuspenseQuery(adminProductQueryOptions(productId))
	const pickRating = (rating: number | undefined) =>
		navigate({
			search: (previous) => ({ ...previous, rating }),
			replace: true,
			resetScroll: false,
		})

	return {
		summary: toReviewSummary(product.data, search.rating),
		title: m.product_reviews_summary_title(),
		caption: m.product_reviews_summary_caption(),
		filterLabel: m.product_reviews_filter_label(),
		emptyDescription: m.product_reviews_empty(),
		clearLabel: m.product_reviews_filter_clear(),
		hasRating: search.rating !== undefined,
		toggle: (stars: number) => pickRating(search.rating === stars ? undefined : stars),
		clear: () => pickRating(undefined),
	}
}
