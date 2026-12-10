import { DataTable, ListEmptyState } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { productColumns } from "@web/routes/_authenticated/products/_components/product-columns"
import { useProductTable } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductsTable(): ReactElement {
	const view = useProductTable()

	return (
		<DataTable
			label={m.products_table_label()}
			rows={view.rows}
			columns={productColumns(view)}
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
