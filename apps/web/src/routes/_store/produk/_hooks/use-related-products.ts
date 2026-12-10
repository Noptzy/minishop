import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import {
	CATALOG_SORT,
	storeProductListQueryOptions,
	storeProductQueryOptions,
	toProductCard,
} from "@web/libs/storefront"

const detailRoute = getRouteApi("/_store/produk/$productId")
const RELATED_LIMIT = 8

export function relatedQuery(categorySlug: string) {
	return storeProductListQueryOptions(
		{ page: 1, q: "", category: categorySlug, sort: CATALOG_SORT.bestSelling },
		{ pageSize: 10 },
	)
}

export function useRelatedProducts() {
	const { productId } = detailRoute.useParams()
	const product = useSuspenseQuery(storeProductQueryOptions(productId))
	const related = useSuspenseQuery(relatedQuery(product.data.category?.slug ?? ""))

	return {
		cards: related.data.rows
			.filter((item) => item.id !== productId)
			.slice(0, RELATED_LIMIT)
			.map(toProductCard),
		title: m.store_related_title({ category: product.data.category?.name ?? "" }),
	}
}
