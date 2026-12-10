import { useQuery } from "@tanstack/react-query"
import { useSelector } from "@tanstack/react-store"
import {
	MIN_TERM_LENGTH,
	searchStore,
	setSearchDraft,
	setSearchTerm,
} from "@web/components/store/search-store"
import { useSyncSearchFromUrl } from "@web/components/store/use-sync-search-from-url"
import { useDebouncedCallback } from "@web/components/ui/data-table/use-debounced-callback"
import { SEARCH_DEBOUNCE_MS } from "@web/libs/constant"
import {
	ALL_CATEGORIES,
	CATALOG_SORT,
	recentStore,
	storeCategoriesQueryOptions,
	storeProductListQueryOptions,
	toProductCard,
} from "@web/libs/storefront"

const RESULT_LIMIT = 6

export function useStoreSearch() {
	const term = useSelector(searchStore, (state) => state.term)
	const draft = useSelector(searchStore, (state) => state.draft)
	useSyncSearchFromUrl()
	const recent = useSelector(recentStore, (state) => state.items)
	const categories = useQuery({ ...storeCategoriesQueryOptions(), throwOnError: false })
	const isSearching = term.length >= MIN_TERM_LENGTH
	const typed = draft.trim().length
	const results = useQuery({
		...storeProductListQueryOptions(
			{ page: 1, q: term, category: ALL_CATEGORIES, sort: CATALOG_SORT.newest },
			{ pageSize: 10 },
		),
		enabled: isSearching,
		throwOnError: false,
	})
	const updateTerm = useDebouncedCallback(setSearchTerm, SEARCH_DEBOUNCE_MS)

	return {
		term,
		recent,
		categories: categories.data ?? [],
		results: isSearching
			? (results.data?.rows ?? []).slice(0, RESULT_LIMIT).map(toProductCard)
			: [],
		isLoading: isSearching && results.isFetching,
		isSearching,
		isTooShort: typed > 0 && typed < MIN_TERM_LENGTH,
		draft,
		onChange: (value: string) => {
			setSearchDraft(value)
			updateTerm(value)
		},
		close: () => {
			const active = document.activeElement
			if (active instanceof HTMLElement) active.blur()
		},
	}
}
