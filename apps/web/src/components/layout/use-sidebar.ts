import { RiMenuFoldLine, RiMenuUnfoldLine } from "@remixicon/react"
import { useSelector } from "@tanstack/react-store"
import { layoutStore, setMobileNavOpen, toggleSidebar } from "@web/components/layout/layout-store"
import { NAV_ITEMS } from "@web/components/layout/nav-items"
import { m } from "@web/libs/paraglide"

export function useSidebar() {
	const isCollapsed = useSelector(layoutStore, (state) => state.isSidebarCollapsed)
	const isMobileNavOpen = useSelector(layoutStore, (state) => state.isMobileNavOpen)

	return {
		isCollapsed,
		isMobileNavOpen,
		items: NAV_ITEMS.map((item) => ({
			id: item.id,
			to: item.to,
			label: item.label(),
			icon: item.icon,
			permission: item.permission,
		})),
		toggleIcon: isCollapsed ? RiMenuUnfoldLine : RiMenuFoldLine,
		toggleLabel: isCollapsed ? m.layout_expand_sidebar() : m.layout_collapse_sidebar(),
		toggle: toggleSidebar,
		openMobileNav: () => setMobileNavOpen(true),
		closeMobileNav: () => setMobileNavOpen(false),
		setMobileNavOpen,
	}
}
