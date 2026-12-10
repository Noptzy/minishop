import {
	ALL_CATEGORIES,
	CATALOG_SORT,
	type TCatalogSearch,
} from "@web/libs/storefront/catalog-search"

export function toCatalogLink(overrides: Partial<TCatalogSearch> = {}): TCatalogSearch {
	return {
		page: 1,
		q: "",
		category: ALL_CATEGORIES,
		sort: CATALOG_SORT.newest,
		...overrides,
	}
}
