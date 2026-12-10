import { DATE_RANGE, DEFAULT_PAGE_SIZE, SORT_ORDER } from "@web/libs/constant"
import { ORDER_SORT_FIELD } from "@web/routes/_authenticated/orders/_constants"
import type { TOrderListSearch } from "@web/routes/_authenticated/orders/_schema/order-list-search"

export const DEFAULT_ORDER_LIST_SEARCH: TOrderListSearch = {
	page: 1,
	pageSize: DEFAULT_PAGE_SIZE,
	q: "",
	sort: ORDER_SORT_FIELD.createdAt,
	order: SORT_ORDER.desc,
	range: DATE_RANGE.all,
}
