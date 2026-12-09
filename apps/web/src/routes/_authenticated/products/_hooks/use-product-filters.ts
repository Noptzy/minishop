import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { categoryListQueryOptions } from "@web/routes/_authenticated/products/_apis"
import {
	ALL_CATEGORIES,
	PRODUCT_SORT_OPTION,
	PRODUCT_TRASHED,
} from "@web/routes/_authenticated/products/_constants"
import { useProductList } from "@web/routes/_authenticated/products/_hooks/use-product-list"
import {
	parseSortOptionId,
	toSortOptionId,
	toTrashed,
} from "@web/routes/_authenticated/products/_schema"

export function useProductFilters() {
	const list = useProductList()
	const categories = useSuspenseQuery(categoryListQueryOptions())

	return {
		query: list.search.q,
		category: list.search.category,
		trashed: list.search.trashed,
		sortValue: toSortOptionId(list.search.sort, list.search.order),
		isFiltered: list.isFiltered,
		categoryOptions: [
			{ id: ALL_CATEGORIES, label: m.products_filter_all_categories() },
			...categories.data.rows.map((category) => ({ id: category.slug, label: category.name })),
		],
		trashedOptions: [
			{ id: PRODUCT_TRASHED.without, label: m.products_filter_active() },
			{ id: PRODUCT_TRASHED.only, label: m.products_filter_deleted() },
			{ id: PRODUCT_TRASHED.with, label: m.products_filter_everything() },
		],
		sortOptions: [
			{ id: PRODUCT_SORT_OPTION.newest, label: m.sort_newest() },
			{ id: PRODUCT_SORT_OPTION.oldest, label: m.sort_oldest() },
			{ id: PRODUCT_SORT_OPTION.priceHigh, label: m.products_sort_price_high() },
			{ id: PRODUCT_SORT_OPTION.priceLow, label: m.products_sort_price_low() },
			{ id: PRODUCT_SORT_OPTION.stockMost, label: m.products_sort_stock_most() },
			{ id: PRODUCT_SORT_OPTION.stockLeast, label: m.products_sort_stock_least() },
			{ id: PRODUCT_SORT_OPTION.nameAsc, label: m.sort_name_asc() },
			{ id: PRODUCT_SORT_OPTION.nameDesc, label: m.sort_name_desc() },
		],
		search: (q: string) => list.update({ q }),
		selectCategory: (category: string) => list.update({ category }),
		selectTrashed: (optionId: string) => list.update({ trashed: toTrashed(optionId) }),
		selectSort: (optionId: string) => list.update(parseSortOptionId(optionId)),
		clearFilters: list.clearFilters,
	}
}
