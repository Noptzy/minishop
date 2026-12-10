import { Outlet } from "@tanstack/react-router"
import { Sidebar } from "@web/components/layout/sidebar"
import { Topbar } from "@web/components/layout/topbar"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { Drawer } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function AppShell(): ReactElement {
	const view = useSidebar()

	return (
		<div className="flex h-dvh bg-background-full">
			<div className="hidden border-e border-separator-border lg:flex">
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
				<main className="flex-1 overflow-y-auto p-4 sm:p-6">
					<Outlet />
				</main>
			</div>
		</div>
	)
}
