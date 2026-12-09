import type { TDateRange } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { ORDER_SORT_OPTION } from "@web/routes/_authenticated/orders/_constants"
import { useOrderList } from "@web/routes/_authenticated/orders/_hooks/use-order-list"
import {
	parseOrderSortOptionId,
	toOrderSortOptionId,
} from "@web/routes/_authenticated/orders/_schema"

export function useOrderFilters() {
	const list = useOrderList()

	return {
		query: list.search.q,
		range: list.search.range,
		sortValue: toOrderSortOptionId(list.search.sort, list.search.order),
		isFiltered: list.isFiltered,
		sortOptions: [
			{ id: ORDER_SORT_OPTION.newest, label: m.sort_newest() },
			{ id: ORDER_SORT_OPTION.oldest, label: m.sort_oldest() },
			{ id: ORDER_SORT_OPTION.totalHigh, label: m.orders_sort_total_high() },
			{ id: ORDER_SORT_OPTION.totalLow, label: m.orders_sort_total_low() },
		],
		search: (q: string) => list.update({ q }),
		selectRange: (range: TDateRange) => list.update({ range }),
		selectSort: (optionId: string) => list.update(parseOrderSortOptionId(optionId)),
		clearFilters: list.clearFilters,
	}
}
