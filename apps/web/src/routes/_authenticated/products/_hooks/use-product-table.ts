import { SORT_ORDER } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { TProductRow } from "@web/routes/_authenticated/products/_hooks/to-product-rows"
import { useProductList } from "@web/routes/_authenticated/products/_hooks/use-product-list"
import { nextSortFor } from "@web/routes/_authenticated/products/_schema"
import {
	openAdjustStock,
	openDeleteProduct,
	openEditProduct,
	openRestoreProduct,
} from "@web/routes/_authenticated/products/_stores"

export function useProductTable() {
	const list = useProductList()

	return {
		rows: list.rows,
		meta: list.meta,
		pageSize: list.search.pageSize,
		sort: {
			key: list.search.sort,
			order: list.search.order === SORT_ORDER.asc ? SORT_ORDER.asc : SORT_ORDER.desc,
		},
		isFiltered: list.isFiltered,
		emptyTitle: m.products_empty_title(),
		emptyDescription: m.products_empty_description(),
		sortBy: (field: string) => list.update(nextSortFor(list.search, field)),
		setPage: list.setPage,
		setPageSize: list.setPageSize,
		clearFilters: list.clearFilters,
		requestEdit: (row: TProductRow) => openEditProduct(row.product),
		requestAdjust: (row: TProductRow) => openAdjustStock(row.product),
		requestRemove: (row: TProductRow) => openDeleteProduct(row.product),
		requestRestore: (row: TProductRow) => openRestoreProduct(row.product),
	}
}
