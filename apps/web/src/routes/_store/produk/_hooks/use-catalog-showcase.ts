import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { storeCategoriesQueryOptions } from "@web/libs/storefront"
import { homeProductsQuery } from "@web/routes/_store/_hooks/use-home"
import { toCategoryBanners, toShelves } from "@web/routes/_store/produk/_hooks/to-catalog-showcase"

const catalogRoute = getRouteApi("/_store/produk/")

export function useCatalogShowcase() {
	const search = catalogRoute.useSearch()
	const categories = useSuspenseQuery(storeCategoriesQueryOptions())
	const products = useSuspenseQuery(homeProductsQuery())
	const rows = products.data.rows

	return {
		banners: toCategoryBanners(categories.data, rows, search.category),
		shelves: toShelves(rows),
	}
}
