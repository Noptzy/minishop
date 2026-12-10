import { useRouter } from "@tanstack/react-router"
import { SORT_ORDER } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { TOrderRow } from "@web/routes/_authenticated/orders/_hooks/to-order-rows"
import { useOrderList } from "@web/routes/_authenticated/orders/_hooks/use-order-list"
import { nextOrderSortFor } from "@web/routes/_authenticated/orders/_schema"

export function useOrderTable() {
	const list = useOrderList()
	const router = useRouter()

	return {
		rows: list.rows,
		meta: list.meta,
		pageSize: list.search.pageSize,
		sort: {
			key: list.search.sort,
			order: list.search.order === SORT_ORDER.asc ? SORT_ORDER.asc : SORT_ORDER.desc,
		},
		isFiltered: list.isFiltered,
		emptyTitle: m.orders_empty_title(),
		emptyDescription: m.orders_empty_description(),
		sortBy: (field: string) => list.update(nextOrderSortFor(list.search, field)),
		setPage: list.setPage,
		setPageSize: list.setPageSize,
		clearFilters: list.clearFilters,
		openOrder: (row: TOrderRow) =>
			router.navigate({ to: "/orders/$orderId", params: { orderId: row.id } }),
	}
}
