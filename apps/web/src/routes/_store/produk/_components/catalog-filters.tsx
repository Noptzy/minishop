import { FilterChips } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import type { ReactElement } from "react"

export function CatalogFilters(): ReactElement {
	const view = useCatalog()

	return (
		<FilterChips
			chips={view.categoryChips}
			value={view.search.category}
			label={m.store_filter_categories()}
			onChange={view.selectCategory}
		/>
	)
}
