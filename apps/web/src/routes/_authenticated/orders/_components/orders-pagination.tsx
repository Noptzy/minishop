import { PaginationBar } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useOrderTable } from "@web/routes/_authenticated/orders/_hooks"
import type { ReactElement } from "react"

export function OrdersPagination(): ReactElement {
	const view = useOrderTable()

	return (
		<PaginationBar
			title={m.orders_list_title()}
			meta={view.meta}
			rowCount={view.rows.length}
			pageSize={view.pageSize}
			onPageChange={view.setPage}
			onPageSizeChange={view.setPageSize}
		/>
	)
}
