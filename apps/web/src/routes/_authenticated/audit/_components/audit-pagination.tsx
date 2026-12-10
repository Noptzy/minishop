import { PaginationBar } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useAuditTable } from "@web/routes/_authenticated/audit/_hooks"
import type { ReactElement } from "react"

export function AuditPagination(): ReactElement {
	const view = useAuditTable()

	return (
		<PaginationBar
			title={m.audit_list_title()}
			meta={view.meta}
			rowCount={view.rows.length}
			pageSize={view.pageSize}
			onPageChange={view.setPage}
			onPageSizeChange={view.setPageSize}
		/>
	)
}
