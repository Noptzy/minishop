import type { TCatalogSearch } from "@web/libs/storefront/catalog-search"

export type TCatalogFilters = Pick<
	TCatalogSearch,
	"minPrice" | "maxPrice" | "minRating" | "inStock"
>

export type TPriceRange = { min?: number; max?: number }

export const RATING_THRESHOLDS = [4, 3, 2] as const

export const PRICE_PRESETS = [
	{ id: "under-100", max: 100_000 },
	{ id: "100-250", min: 100_000, max: 250_000 },
	{ id: "250-500", min: 250_000, max: 500_000 },
	{ id: "500-1000", min: 500_000, max: 1_000_000 },
	{ id: "over-1000", min: 1_000_000 },
] as const

export const CLEARED_FILTERS: TCatalogFilters = {
	minPrice: undefined,
	maxPrice: undefined,
	minRating: undefined,
	inStock: undefined,
}

export const CLEARED_PRICE: TPriceRange = { min: undefined, max: undefined }

export function hasPriceFilter(filters: TCatalogFilters): boolean {
	return filters.minPrice !== undefined || filters.maxPrice !== undefined
}

export function countActiveFilters(filters: TCatalogFilters): number {
	return (
		Number(hasPriceFilter(filters)) +
		Number(filters.minRating !== undefined) +
		Number(filters.inStock === true)
	)
}

export function matchPricePreset(range: TPriceRange): (typeof PRICE_PRESETS)[number] | undefined {
	return PRICE_PRESETS.find((preset) => {
		const min = "min" in preset ? preset.min : undefined
		const max = "max" in preset ? preset.max : undefined
		return min === range.min && max === range.max
	})
}

export function toApiFilters(filters: TCatalogFilters) {
	const isReversed =
		filters.minPrice !== undefined &&
		filters.maxPrice !== undefined &&
		filters.maxPrice < filters.minPrice

	return {
		minPrice: filters.minPrice,
		maxPrice: isReversed ? undefined : filters.maxPrice,
		minRating: filters.minRating,
		inStock: filters.inStock === true ? true : undefined,
	}
}
