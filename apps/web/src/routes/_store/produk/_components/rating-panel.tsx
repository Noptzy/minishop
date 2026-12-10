import { RadioList } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { FilterFooter } from "@web/routes/_store/produk/_components/filter-footer"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import type { ReactElement } from "react"

type TRatingPanelProps = {
	onDone?: () => void
}

export function RatingPanel(props: TRatingPanelProps): ReactElement {
	const view = useCatalogFilters()

	return (
		<div className="flex flex-col gap-3">
			<RadioList
				label={m.store_filter_rating()}
				value={view.ratingValue}
				options={view.ratingOptions}
				onChange={view.setRating}
			/>
			{props.onDone && <FilterFooter onReset={view.resetRating} onDone={props.onDone} />}
		</div>
	)
}
