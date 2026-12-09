import type { paths } from "@web/libs/api"
import { PAGE_SIZE_QUERY } from "@web/libs/constant"
import type { TAuditListSearch } from "@web/routes/_authenticated/audit/_schema/audit-list-search"

type TAuditListQuery = NonNullable<paths["/v1/admin/audit-logs"]["get"]["parameters"]["query"]>

export function toAuditListQuery(search: TAuditListSearch): TAuditListQuery {
	return {
		page: search.page,
		pageSize: PAGE_SIZE_QUERY[search.pageSize],
		sort: "createdAt",
		order: search.order,
		q: search.q === "" ? undefined : search.q,
		range: search.range,
	}
}
