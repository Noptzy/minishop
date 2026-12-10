import { useAppForm } from "@web/components/ui/form"
import type { TPriceRange } from "@web/libs/storefront"
import { selectedPresetId } from "@web/routes/_store/produk/_hooks/to-filter-options"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import {
	EMPTY_PRICE_FILTER,
	priceFilterSchema,
	toPriceRange,
	toPriceValues,
} from "@web/routes/_store/produk/_schema/price-filter-schema"
import type { FormEvent } from "react"

export function usePricePanel(onDone: () => void) {
	const filters = useCatalogFilters()

	const form = useAppForm({
		defaultValues: toPriceValues(filters.price),
		validators: { onChange: priceFilterSchema, onSubmit: priceFilterSchema },
		onSubmit: ({ value }) => {
			filters.setPrice(toPriceRange(value))
			onDone()
		},
	})

	const choose = (range: TPriceRange) => {
		form.reset(toPriceValues(range))
		filters.setPrice(range)
	}

	return {
		form,
		options: filters.priceOptions,
		selectedId: selectedPresetId(filters.price),
		choose,
		reset: () => {
			form.reset(EMPTY_PRICE_FILTER)
			filters.resetPrice()
		},
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
	}
}
