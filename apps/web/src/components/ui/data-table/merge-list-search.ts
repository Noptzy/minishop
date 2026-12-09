import type { TBaseListSearch } from "@web/components/ui/data-table/list-search-schema"

const FIRST_PAGE = 1

export function mergeListSearch<TSearch extends TBaseListSearch>(
	current: TSearch,
	patch: Partial<TSearch>,
): TSearch {
	return { ...current, ...patch, page: patch.page ?? FIRST_PAGE }
}
