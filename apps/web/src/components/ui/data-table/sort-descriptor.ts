import type { TDataSort } from "@web/components/ui/data-table/data-table-columns"
import { SORT_ORDER } from "@web/libs/constant"
import type { SortDescriptor } from "react-aria-components"

export function toSortDescriptor(sort: TDataSort | undefined): SortDescriptor | undefined {
	if (sort === undefined) return undefined
	return {
		column: sort.key,
		direction: sort.order === SORT_ORDER.asc ? "ascending" : "descending",
	}
}

export function createRowActionHandler<TRow>(
	rows: TRow[],
	getRowId: (row: TRow) => string,
	onRowPress: ((row: TRow) => void) | undefined,
): ((key: string | number) => void) | undefined {
	if (onRowPress === undefined) return undefined

	return (key) => {
		const row = rows.find((item) => getRowId(item) === String(key))
		if (row !== undefined) onRowPress(row)
	}
}
