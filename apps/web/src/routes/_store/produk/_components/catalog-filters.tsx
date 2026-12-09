import { FilterChips } from "@web/components/store"
import { SearchInput, SortSelect } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import type { ReactElement } from "react"

export function CatalogFilters(): ReactElement {
	const view = useCatalog()

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center gap-3">
				<SearchInput
					value={view.search.q}
					label={m.store_search_label()}
					placeholder={m.store_search_placeholder()}
					onSearch={view.setQuery}
				/>
				<SortSelect options={view.sortOptions} value={view.sortValue} onChange={view.selectSort} />
			</div>
			<FilterChips
				chips={view.categoryChips}
				value={view.search.category}
				label={m.store_filter_categories()}
				onChange={view.selectCategory}
			/>
		</div>
	)
}
