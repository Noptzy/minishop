import { SORT_ORDER } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { useAuditList } from "@web/routes/_authenticated/audit/_hooks/use-audit-list"

export function useAuditTable() {
	const list = useAuditList()
	const toggledOrder = list.search.order === SORT_ORDER.asc ? SORT_ORDER.desc : SORT_ORDER.asc

	return {
		rows: list.rows,
		meta: list.meta,
		pageSize: list.search.pageSize,
		sort: { key: "createdAt", order: list.search.order },
		isFiltered: list.isFiltered,
		emptyTitle: m.audit_empty_title(),
		emptyDescription: m.audit_empty_description(),
		sortBy: () => list.update({ order: toggledOrder }),
		setPage: list.setPage,
		setPageSize: list.setPageSize,
		clearFilters: list.clearFilters,
	}
}
