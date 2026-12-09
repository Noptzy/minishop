import { DataTable, ListEmptyState } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { orderColumns } from "@web/routes/_authenticated/orders/_components/order-columns"
import { useOrderTable } from "@web/routes/_authenticated/orders/_hooks"
import type { ReactElement } from "react"

export function OrdersTable(): ReactElement {
	const view = useOrderTable()

	return (
		<DataTable
			label={m.orders_table_label()}
			rows={view.rows}
			columns={orderColumns()}
			getRowId={(row) => row.id}
			sort={view.sort}
			onSort={view.sortBy}
			onRowPress={view.openOrder}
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
