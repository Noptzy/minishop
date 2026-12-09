import { Button } from "@web/components/ui"
import { DateRangePresets, SearchInput, SortSelect } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useAuditFilters } from "@web/routes/_authenticated/audit/_hooks"
import type { ReactElement } from "react"

export function AuditFilters(): ReactElement {
	const view = useAuditFilters()

	return (
		<div className="flex flex-wrap items-center gap-2">
			<SearchInput
				value={view.query}
				label={m.audit_search_label()}
				placeholder={m.audit_search_placeholder()}
				onSearch={view.search}
			/>
			<DateRangePresets value={view.range} onChange={view.selectRange} />
			<SortSelect options={view.sortOptions} value={view.sortValue} onChange={view.selectSort} />
			{view.isFiltered && (
				<Button variant="ghost" size="small" onClick={view.clearFilters}>
					{m.list_clear_filters()}
				</Button>
			)}
		</div>
	)
}
