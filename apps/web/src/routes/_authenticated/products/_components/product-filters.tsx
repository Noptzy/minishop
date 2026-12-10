import { RiFolderLine, RiToggleLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { FilterSelect, SearchInput, SortSelect } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useProductFilters } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductFilters(): ReactElement {
	const view = useProductFilters()

	return (
		<div className="flex flex-wrap items-center gap-2">
			<SearchInput
				value={view.query}
				label={m.products_search_label()}
				placeholder={m.products_search_placeholder()}
				onSearch={view.search}
			/>
			<FilterSelect
				label={m.products_filter_category()}
				icon={RiFolderLine}
				value={view.category}
				options={view.categoryOptions}
				onChange={view.selectCategory}
			/>
			<FilterSelect
				label={m.products_filter_status()}
				icon={RiToggleLine}
				value={view.trashed}
				options={view.trashedOptions}
				onChange={view.selectTrashed}
			/>
			<SortSelect options={view.sortOptions} value={view.sortValue} onChange={view.selectSort} />
			{view.isFiltered && (
				<Button variant="ghost" size="small" onClick={view.clearFilters}>
					{m.list_clear_filters()}
				</Button>
			)}
		</div>
	)
}
