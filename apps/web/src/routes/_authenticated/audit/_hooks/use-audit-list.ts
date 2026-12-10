import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { mergeListSearch } from "@web/components/ui/data-table"
import { DATE_RANGE, type TPageSize } from "@web/libs/constant"
import { auditListQueryOptions } from "@web/routes/_authenticated/audit/_apis"
import { toAuditRow } from "@web/routes/_authenticated/audit/_hooks/to-audit-rows"
import type { TAuditListSearch } from "@web/routes/_authenticated/audit/_schema"

const auditRoute = getRouteApi("/_authenticated/audit/")

const DEFAULT_FILTERS = { q: "", range: DATE_RANGE.week } as const

export function useAuditList() {
	const search = auditRoute.useSearch()
	const navigate = auditRoute.useNavigate()
	const logs = useSuspenseQuery({
		...auditListQueryOptions(search),
		select: (page) => ({ rows: page.rows.map(toAuditRow), meta: page.meta }),
	})

	const update = (patch: Partial<TAuditListSearch>) =>
		navigate({ search: (current) => mergeListSearch(current, patch) })

	return {
		search,
		rows: logs.data.rows,
		meta: logs.data.meta,
		isFiltered: search.q !== DEFAULT_FILTERS.q || search.range !== DEFAULT_FILTERS.range,
		update,
		setPage: (page: number) => update({ page }),
		setPageSize: (pageSize: TPageSize) => update({ pageSize }),
		clearFilters: () => update({ ...DEFAULT_FILTERS }),
	}
}
