import { getRouteApi } from "@tanstack/react-router"
import {
	CLEARED_FILTERS,
	CLEARED_PRICE,
	countActiveFilters,
	type TCatalogFilters,
	type TPriceRange,
} from "@web/libs/storefront"
import {
	fromRatingValue,
	toPriceOptions,
	toPricePillLabel,
	toRatingOptions,
	toRatingPillLabel,
	toRatingValue,
} from "@web/routes/_store/produk/_hooks/to-filter-options"

const catalogRoute = getRouteApi("/_store/produk/")

const FIRST_PAGE = 1

export function useCatalogFilters() {
	const search = catalogRoute.useSearch()
	const navigate = catalogRoute.useNavigate()
	const price: TPriceRange = { min: search.minPrice, max: search.maxPrice }

	const apply = (patch: Partial<TCatalogFilters>) =>
		navigate({
			search: (current) => ({ ...current, ...patch, page: FIRST_PAGE }),
			resetScroll: false,
		})

	return {
		isInStock: search.inStock === true,
		price,
		ratingValue: toRatingValue(search.minRating),
		hasRating: search.minRating !== undefined,
		hasPrice: price.min !== undefined || price.max !== undefined,
		activeCount: countActiveFilters(search),
		ratingPillLabel: toRatingPillLabel(search.minRating),
		pricePillLabel: toPricePillLabel(price),
		ratingOptions: toRatingOptions(),
		priceOptions: toPriceOptions(),
		setInStock: (isInStock: boolean) => apply({ inStock: isInStock ? true : undefined }),
		setRating: (value: string) => apply({ minRating: fromRatingValue(value) }),
		setPrice: (range: TPriceRange) => apply({ minPrice: range.min, maxPrice: range.max }),
		resetRating: () => apply({ minRating: undefined }),
		resetPrice: () => apply({ minPrice: CLEARED_PRICE.min, maxPrice: CLEARED_PRICE.max }),
		resetAll: () => apply(CLEARED_FILTERS),
	}
}
