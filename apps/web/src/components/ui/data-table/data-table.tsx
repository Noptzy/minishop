import { type RowData, useTable } from "@tanstack/react-table"
import {
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@web/components/ui/base/table/table"
import {
	dataTableFeatures,
	type TDataColumn,
	type TDataSort,
	toTableColumns,
} from "@web/components/ui/data-table/data-table-columns"
import {
	createRowActionHandler,
	toSortDescriptor,
} from "@web/components/ui/data-table/sort-descriptor"
import { SortGlyph } from "@web/components/ui/data-table/sort-glyph"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TDataTableProps<TRow extends RowData> = {
	label: string
	rows: TRow[]
	columns: TDataColumn<TRow>[]
	getRowId: (row: TRow) => string
	sort?: TDataSort
	onSort?: (sortKey: string) => void
	onRowPress?: (row: TRow) => void
	emptyState: ReactElement
}

export function DataTable<TRow extends RowData>(props: TDataTableProps<TRow>): ReactElement {
	const table = useTable({
		features: dataTableFeatures,
		columns: toTableColumns(props.columns),
		data: props.rows,
		getRowId: props.getRowId,
	})
	const headers = table.getHeaderGroups().flatMap((group) => group.headers)
	const specs = new Map(props.columns.map((column) => [column.id, column]))

	return (
		<Table
			aria-label={props.label}
			sortDescriptor={toSortDescriptor(props.sort)}
			onSortChange={(descriptor) => props.onSort?.(String(descriptor.column))}
			onRowAction={createRowActionHandler(props.rows, props.getRowId, props.onRowPress)}
		>
			<TableHeader>
				{headers.map((header, index) => (
					<TableColumn
						key={header.id}
						id={header.id}
						isRowHeader={index === 0}
						allowsSorting={specs.get(header.column.id)?.sortKey !== undefined}
						className={cx(specs.get(header.column.id)?.isEnd && "text-end")}
					>
						{({ sortDirection }) => (
							<span className="inline-flex items-center gap-1">
								<table.FlexRender header={header} />
								{specs.get(header.column.id)?.sortKey !== undefined && (
									<SortGlyph direction={sortDirection} />
								)}
							</span>
						)}
					</TableColumn>
				))}
			</TableHeader>
			<TableBody items={table.getRowModel().rows} renderEmptyState={() => props.emptyState}>
				{(row) => (
					<TableRow id={row.id}>
						{row.getAllCells().map((cell) => (
							<TableCell
								key={cell.id}
								className={cx(specs.get(cell.column.id)?.isEnd && "text-end")}
							>
								<table.FlexRender cell={cell} />
							</TableCell>
						))}
					</TableRow>
				)}
			</TableBody>
		</Table>
	)
}
