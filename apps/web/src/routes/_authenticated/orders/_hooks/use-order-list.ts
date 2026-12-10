import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { mergeListSearch } from "@web/components/ui/data-table"
import { DATE_RANGE, type TPageSize } from "@web/libs/constant"
import { orderListQueryOptions } from "@web/routes/_authenticated/orders/_apis"
import { toOrderRow } from "@web/routes/_authenticated/orders/_hooks/to-order-rows"
import type { TOrderListSearch } from "@web/routes/_authenticated/orders/_schema"

const ordersRoute = getRouteApi("/_authenticated/orders/")

const DEFAULT_FILTERS = { q: "", range: DATE_RANGE.all } as const

export function useOrderList() {
	const search = ordersRoute.useSearch()
	const navigate = ordersRoute.useNavigate()
	const orders = useSuspenseQuery({
		...orderListQueryOptions(search),
		select: (page) => ({ rows: page.rows.map(toOrderRow), meta: page.meta }),
	})

	const update = (patch: Partial<TOrderListSearch>) =>
		navigate({ search: (current) => mergeListSearch(current, patch) })

	return {
		search,
		rows: orders.data.rows,
		meta: orders.data.meta,
		isFiltered: search.q !== DEFAULT_FILTERS.q || search.range !== DEFAULT_FILTERS.range,
		update,
		setPage: (page: number) => update({ page }),
		setPageSize: (pageSize: TPageSize) => update({ pageSize }),
		clearFilters: () => update({ ...DEFAULT_FILTERS }),
	}
}
