import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { api, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import {
	type TAuditListSearch,
	type TAuditLog,
	toAuditListQuery,
} from "@web/routes/_authenticated/audit/_schema"

export const auditKeys = {
	all: ["audit"] as const,
	lists: () => [...auditKeys.all, "list"] as const,
	list: (search: TAuditListSearch) => [...auditKeys.lists(), search] as const,
}

export function auditListQueryOptions(search: TAuditListSearch) {
	return queryOptions({
		queryKey: auditKeys.list(search),
		queryFn: async () =>
			unwrapPage<TAuditLog>(
				await api.GET("/v1/admin/audit-logs", { params: { query: toAuditListQuery(search) } }),
				m.audit_load_failed(),
			),
		placeholderData: keepPreviousData,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
