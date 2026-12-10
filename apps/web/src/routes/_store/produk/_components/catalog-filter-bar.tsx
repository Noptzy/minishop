import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { FilterDrawer } from "@web/routes/_store/produk/_components/filter-drawer"
import { filterPillClass } from "@web/routes/_store/produk/_components/filter-pill-class"
import { PriceFilter } from "@web/routes/_store/produk/_components/price-filter"
import { RatingFilter } from "@web/routes/_store/produk/_components/rating-filter"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import type { ReactElement } from "react"

export function CatalogFilterBar(): ReactElement {
	const view = useCatalogFilters()

	return (
		<fieldset className="m-0 flex min-w-0 flex-wrap items-center justify-center gap-2 border-0 p-0">
			<legend className="sr-only">{m.store_filters_title()}</legend>
			<FilterDrawer />
			<Button
				variant="secondary"
				size="medium"
				aria-pressed={view.isInStock}
				onClick={() => view.setInStock(!view.isInStock)}
				className={filterPillClass(view.isInStock)}
			>
				{m.store_filter_in_stock()}
			</Button>
			<RatingFilter />
			<PriceFilter />
			{view.activeCount > 0 && (
				<Button variant="ghost" size="medium" onClick={view.resetAll} className="rounded-full">
					{m.list_clear_filters()}
				</Button>
			)}
		</fieldset>
	)
}
