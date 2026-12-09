import { PaginationBar } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useProductTable } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductsPagination(): ReactElement {
	const view = useProductTable()

	return (
		<PaginationBar
			title={m.products_list_title()}
			meta={view.meta}
			rowCount={view.rows.length}
			pageSize={view.pageSize}
			onPageChange={view.setPage}
			onPageSizeChange={view.setPageSize}
		/>
	)
}
