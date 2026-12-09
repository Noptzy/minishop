import type { paths } from "@web/libs/api"
import { PAGE_SIZE_QUERY } from "@web/libs/constant"
import type { TOrderListSearch } from "@web/routes/_authenticated/orders/_schema/order-list-search"

type TOrderListQuery = NonNullable<paths["/v1/admin/orders"]["get"]["parameters"]["query"]>

export function toOrderListQuery(search: TOrderListSearch): TOrderListQuery {
	return {
		page: search.page,
		pageSize: PAGE_SIZE_QUERY[search.pageSize],
		sort: search.sort,
		order: search.order,
		q: search.q === "" ? undefined : search.q,
		range: search.range,
	}
}
