import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { mergeListSearch } from "@web/components/ui/data-table"
import type { TPageSize } from "@web/libs/constant"
import { productListQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { ALL_CATEGORIES, PRODUCT_TRASHED } from "@web/routes/_authenticated/products/_constants"
import { toProductRow } from "@web/routes/_authenticated/products/_hooks/to-product-rows"
import type { TProductListSearch } from "@web/routes/_authenticated/products/_schema"

const productsRoute = getRouteApi("/_authenticated/products/")

const DEFAULT_FILTERS = {
	q: "",
	category: ALL_CATEGORIES,
	trashed: PRODUCT_TRASHED.without,
} as const

export function useProductList() {
	const search = productsRoute.useSearch()
	const navigate = productsRoute.useNavigate()
	const products = useSuspenseQuery({
		...productListQueryOptions(search),
		select: (page) => ({ rows: page.rows.map(toProductRow), meta: page.meta }),
	})

	const update = (patch: Partial<TProductListSearch>) =>
		navigate({ search: (current) => mergeListSearch(current, patch) })

	return {
		search,
		rows: products.data.rows,
		meta: products.data.meta,
		isFiltered:
			search.q !== DEFAULT_FILTERS.q ||
			search.category !== DEFAULT_FILTERS.category ||
			search.trashed !== DEFAULT_FILTERS.trashed,
		update,
		setPage: (page: number) => update({ page }),
		setPageSize: (pageSize: TPageSize) => update({ pageSize }),
		clearFilters: () => update({ ...DEFAULT_FILTERS }),
	}
}
