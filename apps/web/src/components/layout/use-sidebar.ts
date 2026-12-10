import { RiSideBarLine } from "@remixicon/react"
import { useSelector } from "@tanstack/react-store"
import { openAdminSearch } from "@web/components/layout/admin-search-store"
import { layoutStore, setMobileNavOpen, toggleSidebar } from "@web/components/layout/layout-store"
import { NAV_ITEMS } from "@web/components/layout/nav-items"
import { useNavCounts } from "@web/components/layout/use-nav-counts"
import { m } from "@web/libs/paraglide"

export function useSidebar() {
	const isCollapsed = useSelector(layoutStore, (state) => state.isSidebarCollapsed)
	const isMobileNavOpen = useSelector(layoutStore, (state) => state.isMobileNavOpen)
	const counts = useNavCounts()

	return {
		isCollapsed,
		isMobileNavOpen,
		items: NAV_ITEMS.map((item) => {
			const label = item.label()
			const count = item.counter === undefined ? undefined : counts[item.counter]

			return {
				id: item.id,
				to: item.to,
				label,
				ariaLabel: count === undefined ? label : `${label}, ${count.label}`,
				icon: item.icon,
				permission: item.permission,
				count,
			}
		}),
		toggleIcon: RiSideBarLine,
		toggleLabel: isCollapsed ? m.layout_expand_sidebar() : m.layout_collapse_sidebar(),
		toggle: toggleSidebar,
		openSearch: () => {
			setMobileNavOpen(false)
			openAdminSearch()
		},
		openMobileNav: () => setMobileNavOpen(true),
		closeMobileNav: () => setMobileNavOpen(false),
		setMobileNavOpen,
	}
}
