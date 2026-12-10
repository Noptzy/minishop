import { RiArrowDownSLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { Popover, PopoverTrigger } from "@web/components/ui/base/popover/popover"
import { m } from "@web/libs/paraglide"
import { filterPillClass } from "@web/routes/_store/produk/_components/filter-pill-class"
import { RatingPanel } from "@web/routes/_store/produk/_components/rating-panel"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import type { ReactElement } from "react"

export function RatingFilter(): ReactElement {
	const view = useCatalogFilters()

	return (
		<PopoverTrigger>
			<Button
				variant="secondary"
				size="medium"
				trailingIcon={RiArrowDownSLine}
				className={filterPillClass(view.hasRating)}
			>
				{view.ratingPillLabel}
			</Button>
			<Popover placement="bottom start" aria-label={m.store_filter_rating()} className="w-64">
				{({ close }) => <RatingPanel onDone={close} />}
			</Popover>
		</PopoverTrigger>
	)
}
