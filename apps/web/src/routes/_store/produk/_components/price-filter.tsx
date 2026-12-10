import { RiArrowDownSLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { Popover, PopoverTrigger } from "@web/components/ui/base/popover/popover"
import { m } from "@web/libs/paraglide"
import { filterPillClass } from "@web/routes/_store/produk/_components/filter-pill-class"
import { PricePanel } from "@web/routes/_store/produk/_components/price-panel"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import type { ReactElement } from "react"

export function PriceFilter(): ReactElement {
	const view = useCatalogFilters()

	return (
		<PopoverTrigger>
			<Button
				variant="secondary"
				size="medium"
				trailingIcon={RiArrowDownSLine}
				className={filterPillClass(view.hasPrice)}
			>
				{view.pricePillLabel}
			</Button>
			<Popover placement="bottom start" aria-label={m.store_filter_price()} className="w-96">
				{({ close }) => <PricePanel onDone={close} />}
			</Popover>
		</PopoverTrigger>
	)
}
