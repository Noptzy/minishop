import { useRouterState } from "@tanstack/react-router"
import { setSearchDraft, setSearchTerm } from "@web/components/store/search-store"
import { useEffect } from "react"

const CATALOG_PATH = "/produk"

type TLocation = { pathname: string; search: unknown }

export function readSearchTerm(location: TLocation): string {
	if (location.pathname !== CATALOG_PATH) return ""
	if (typeof location.search !== "object" || location.search === null) return ""
	const term = (location.search as Record<string, unknown>).q
	return typeof term === "string" ? term : ""
}

export function useSyncSearchFromUrl(): void {
	const pathname = useRouterState({ select: (state) => state.location.pathname })
	const term = useRouterState({ select: (state) => readSearchTerm(state.location) })

	useEffect(() => {
		setSearchDraft(term)
		if (term === "") setSearchTerm("")
	}, [pathname, term])
}
