import { SidebarAccount } from "@web/components/layout/sidebar-account"
import { SidebarBrand } from "@web/components/layout/sidebar-brand"
import { SidebarNav } from "@web/components/layout/sidebar-nav"
import { SidebarSearch } from "@web/components/layout/sidebar-search"
import { SidebarTourInvite } from "@web/components/layout/sidebar-tour-invite"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TSidebarProps = {
	isDrawer?: boolean
}

export function Sidebar(props: TSidebarProps): ReactElement {
	const view = useSidebar()
	const isDrawer = props.isDrawer === true
	const isCollapsed = view.isCollapsed && !isDrawer

	return (
		<aside
			className={cx(
				"flex h-full shrink-0 flex-col p-3",
				isDrawer && "w-full",
				!isDrawer &&
					"rounded-3xl bg-background-primary-default shadow-sidebar transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
				!isDrawer && (isCollapsed ? "w-[76px]" : "w-64"),
			)}
		>
			<SidebarBrand
				isCollapsed={isCollapsed}
				isDrawer={isDrawer}
				toggleIcon={view.toggleIcon}
				toggleLabel={view.toggleLabel}
				onToggle={view.toggle}
				onClose={view.closeMobileNav}
			/>
			<SidebarSearch isCollapsed={isCollapsed} onOpen={view.openSearch} />
			<div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
				<SidebarNav items={view.items} isCollapsed={isCollapsed} onNavigate={view.closeMobileNav} />
			</div>
			<div className="mt-3 flex shrink-0 flex-col gap-3">
				{!isCollapsed && <SidebarTourInvite />}
				<SidebarAccount isCollapsed={isCollapsed} />
			</div>
		</aside>
	)
}
