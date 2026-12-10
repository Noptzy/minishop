import { SORT_ORDER, type TDateRange } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import { useAuditList } from "@web/routes/_authenticated/audit/_hooks/use-audit-list"

export function useAuditFilters() {
	const list = useAuditList()

	return {
		query: list.search.q,
		range: list.search.range,
		sortValue: list.search.order,
		isFiltered: list.isFiltered,
		sortOptions: [
			{ id: SORT_ORDER.desc, label: m.sort_newest() },
			{ id: SORT_ORDER.asc, label: m.sort_oldest() },
		],
		search: (q: string) => list.update({ q }),
		selectRange: (range: TDateRange) => list.update({ range }),
		selectSort: (optionId: string) =>
			list.update({ order: optionId === SORT_ORDER.asc ? SORT_ORDER.asc : SORT_ORDER.desc }),
		clearFilters: list.clearFilters,
	}
}
