import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import {
	ALL_CATEGORIES,
	CATALOG_SORT,
	CLEARED_FILTERS,
	countActiveFilters,
	storeCategoriesQueryOptions,
	storeProductListQueryOptions,
	type TCatalogSearch,
	type TCatalogSort,
	toProductCard,
} from "@web/libs/storefront"
import { toCategoryTiles } from "@web/routes/_store/_hooks/to-home"
import { homeProductsQuery } from "@web/routes/_store/_hooks/use-home"

const catalogRoute = getRouteApi("/_store/produk/")

const FIRST_PAGE = 1

export function useCatalog() {
	const search = catalogRoute.useSearch()
	const navigate = catalogRoute.useNavigate()
	const products = useSuspenseQuery(storeProductListQueryOptions(search))
	const categories = useSuspenseQuery(storeCategoriesQueryOptions())
	const covers = useSuspenseQuery(homeProductsQuery())
	const imageBySlug = new Map(
		toCategoryTiles(categories.data, covers.data.rows).map((tile) => [tile.slug, tile.imageUrl]),
	)
	const activeCategory = categories.data.find((category) => category.slug === search.category)

	const update = (patch: Partial<TCatalogSearch>) =>
		navigate({ search: (current) => ({ ...current, ...patch, page: patch.page ?? FIRST_PAGE }) })

	const isFiltered =
		search.q !== "" || search.category !== ALL_CATEGORIES || countActiveFilters(search) > 0

	return {
		search,
		cards: products.data.rows.map(toProductCard),
		meta: products.data.meta,
		isFiltered,
		title: activeCategory?.name ?? m.store_catalog_title(),
		breadcrumbRoot: m.store_catalog_breadcrumb_root(),
		activeCategoryName: activeCategory?.name,
		categoryChips: [
			{ id: ALL_CATEGORIES, label: m.store_filter_all() },
			...categories.data.map((category) => ({
				id: category.slug,
				label: category.name,
				imageUrl: imageBySlug.get(category.slug),
			})),
		],
		sortOptions: [
			{ id: CATALOG_SORT.newest, label: m.sort_newest() },
			{ id: CATALOG_SORT.bestSelling, label: m.store_sort_best_selling() },
			{ id: CATALOG_SORT.priceLow, label: m.store_sort_price_low() },
			{ id: CATALOG_SORT.priceHigh, label: m.store_sort_price_high() },
			{ id: CATALOG_SORT.nameAsc, label: m.sort_name_asc() },
		],
		resultLabel: m.store_result_count({ count: products.data.rows.length }),
		setQuery: (q: string) => update({ q }),
		selectCategory: (category: string) => update({ category }),
		selectSort: (sort: string) =>
			update({
				sort: Object.values(CATALOG_SORT).find((value) => value === sort) ?? CATALOG_SORT.newest,
			}),
		setPage: (page: number) => update({ page }),
		clearFilters: () => update({ q: "", category: ALL_CATEGORIES, ...CLEARED_FILTERS }),
		isLastPageKnown: products.data.meta.isTotalExact,
		sortValue: search.sort as TCatalogSort,
	}
}
