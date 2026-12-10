import { createColumnHelper, type RowData, tableFeatures } from "@tanstack/react-table"
import type { TSortOrder } from "@web/libs/constant"
import type { ReactElement } from "react"

export type TDataColumn<TRow extends RowData> = {
	id: string
	header: string
	cell: (row: TRow) => ReactElement
	sortKey?: string
	isEnd?: boolean
}

export type TDataSort = { key: string; order: TSortOrder }

export const dataTableFeatures = tableFeatures({})

export function toTableColumns<TRow extends RowData>(columns: TDataColumn<TRow>[]) {
	const helper = createColumnHelper<typeof dataTableFeatures, TRow>()

	return helper.columns(
		columns.map((column) =>
			helper.display({
				id: column.id,
				header: column.header,
				cell: (info) => column.cell(info.row.original),
			}),
		),
	)
}
