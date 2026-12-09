import { EmptyState, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { DataTable, type TDataColumn } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import type { TOrderItemRow } from "@web/routes/_authenticated/orders/_hooks"
import type { ReactElement } from "react"

type TOrderItemsTableProps = {
	items: TOrderItemRow[]
}

const columns: TDataColumn<TOrderItemRow>[] = [
	{
		id: "product",
		header: m.order_column_product(),
		cell: (row) => <Typography variant={TYPOGRAPHY_VARIANT.label}>{row.productName}</Typography>,
	},
	{
		id: "unitPrice",
		header: m.order_column_unit_price(),
		isEnd: true,
		cell: (row) => (
			<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.unitPriceLabel}</Typography>
		),
	},
	{
		id: "quantity",
		header: m.order_column_quantity(),
		isEnd: true,
		cell: (row) => (
			<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.quantityLabel}</Typography>
		),
	},
	{
		id: "subtotal",
		header: m.order_column_subtotal(),
		isEnd: true,
		cell: (row) => <Typography variant={TYPOGRAPHY_VARIANT.label}>{row.subtotalLabel}</Typography>,
	},
]

export function OrderItemsTable(props: TOrderItemsTableProps): ReactElement {
	return (
		<DataTable
			label={m.order_items_label()}
			rows={props.items}
			columns={columns}
			getRowId={(row) => row.id}
			emptyState={<EmptyState title={m.order_items_empty()} />}
		/>
	)
}
