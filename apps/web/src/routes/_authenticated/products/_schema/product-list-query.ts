import type { paths } from "@web/libs/api"
import { PAGE_SIZE_QUERY } from "@web/libs/constant"
import { ALL_CATEGORIES } from "@web/routes/_authenticated/products/_constants"
import type { TProductListSearch } from "@web/routes/_authenticated/products/_schema/product-list-search"

type TProductListQuery = NonNullable<paths["/v1/admin/products"]["get"]["parameters"]["query"]>

export function toProductListQuery(search: TProductListSearch): TProductListQuery {
	return {
		page: search.page,
		pageSize: PAGE_SIZE_QUERY[search.pageSize],
		sort: search.sort,
		order: search.order,
		q: search.q === "" ? undefined : search.q,
		category: search.category === ALL_CATEGORIES ? undefined : search.category,
		trashed: search.trashed,
	}
}
