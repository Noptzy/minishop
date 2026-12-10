import { Outlet } from "@tanstack/react-router"
import { AdminSearchDialog } from "@web/components/layout/admin-search-dialog"
import { Sidebar } from "@web/components/layout/sidebar"
import { Topbar } from "@web/components/layout/topbar"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { Drawer } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function AppShell(): ReactElement {
	const view = useSidebar()

	return (
		<div className="flex h-dvh overflow-hidden bg-background-full">
			<div className="hidden shrink-0 py-3 ps-3 pe-3 lg:flex">
				<Sidebar />
			</div>
			<Drawer
				isOpen={view.isMobileNavOpen}
				onOpenChange={view.setMobileNavOpen}
				placement="start"
				size="sm"
				aria-label={m.layout_navigation()}
			>
				<Sidebar isDrawer />
			</Drawer>
			<div className="flex min-w-0 flex-1 flex-col">
				<Topbar />
				<main className="relative flex-1 overflow-y-auto px-4 pb-12 lg:px-6">
					<Outlet />
				</main>
			</div>
			<AdminSearchDialog />
		</div>
	)
}
