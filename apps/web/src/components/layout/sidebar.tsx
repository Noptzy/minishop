import { SidebarAccount } from "@web/components/layout/sidebar-account"
import { SidebarBrand } from "@web/components/layout/sidebar-brand"
import { SidebarNav } from "@web/components/layout/sidebar-nav"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TSidebarProps = {
	isDrawer?: boolean
}

export function Sidebar(props: TSidebarProps): ReactElement {
	const view = useSidebar()
	const isCollapsed = view.isCollapsed && !props.isDrawer

	return (
		<aside
			className={cx(
				"flex h-full shrink-0 flex-col bg-background-primary-default",
				isCollapsed && "w-16",
				!isCollapsed && "w-64",
			)}
		>
			<SidebarBrand isCollapsed={isCollapsed} />
			<div className="flex-1 overflow-y-auto">
				<SidebarNav items={view.items} isCollapsed={isCollapsed} onNavigate={view.closeMobileNav} />
			</div>
			<SidebarAccount isCollapsed={isCollapsed} />
		</aside>
	)
}
