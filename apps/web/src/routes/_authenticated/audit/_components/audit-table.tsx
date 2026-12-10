import { DataTable, ListEmptyState } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { auditColumns } from "@web/routes/_authenticated/audit/_components/audit-columns"
import { useAuditTable } from "@web/routes/_authenticated/audit/_hooks"
import type { ReactElement } from "react"

export function AuditTable(): ReactElement {
	const view = useAuditTable()

	return (
		<DataTable
			label={m.audit_table_label()}
			rows={view.rows}
			columns={auditColumns()}
			getRowId={(row) => row.id}
			sort={view.sort}
			onSort={view.sortBy}
			emptyState={
				<ListEmptyState
					isFiltered={view.isFiltered}
					emptyTitle={view.emptyTitle}
					emptyDescription={view.emptyDescription}
					onClearFilters={view.clearFilters}
				/>
			}
		/>
	)
}
