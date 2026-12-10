import { useRouter, useRouterState } from "@tanstack/react-router"
import { useSelector } from "@tanstack/react-store"
import {
	adminSearchStore,
	closeAdminSearch,
	openAdminSearch,
	setAdminSearchOpen,
	setAdminSearchQuery,
} from "@web/components/layout/admin-search-store"
import { NAV_ITEMS } from "@web/components/layout/nav-items"
import {
	SEARCH_ITEM_KIND,
	toAdminSearchGroups,
	toItemId,
	toLookupPath,
} from "@web/components/layout/to-admin-search-items"
import { useAdminSearchShortcut } from "@web/components/layout/use-admin-search-shortcut"
import { useAuth } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { startTour, TOURS } from "@web/libs/tour"

export function useAdminSearch() {
	const router = useRouter()
	const auth = useAuth()
	const toast = useToast()
	const pathname = useRouterState({ select: (state) => state.location.pathname })
	const isOpen = useSelector(adminSearchStore, (state) => state.isOpen)
	const query = useSelector(adminSearchStore, (state) => state.query)
	useAdminSearchShortcut()

	const goTo = (path: string) => router.history.push(path)

	const choose = async (itemId: string) => {
		const term = query
		closeAdminSearch()

		const lookupPath = toLookupPath(itemId, term)
		if (lookupPath !== undefined) return goTo(lookupPath)

		const page = NAV_ITEMS.find((item) => toItemId(SEARCH_ITEM_KIND.page, item.id) === itemId)
		if (page !== undefined) return goTo(page.to)

		const tour = TOURS.find((item) => toItemId(SEARCH_ITEM_KIND.tour, item.id) === itemId)
		if (tour === undefined) return

		const isStarted = await startTour(tour, { currentPath: pathname, goTo })
		if (!isStarted) toast.show({ title: m.admin_search_tour_missing(), tone: TOAST_TONE.info })
	}

	return {
		isOpen,
		query,
		groups: toAdminSearchGroups({
			navItems: NAV_ITEMS,
			tours: TOURS,
			hasPermission: auth.hasPermission,
			query,
		}),
		open: openAdminSearch,
		setOpen: setAdminSearchOpen,
		setQuery: setAdminSearchQuery,
		choose,
	}
}
