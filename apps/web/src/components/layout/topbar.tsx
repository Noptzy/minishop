import { RiMenuLine } from "@remixicon/react"
import { Breadcrumbs } from "@web/components/layout/breadcrumbs"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { Button, ThemeToggle } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function Topbar(): ReactElement {
	const view = useSidebar()

	return (
		<div className="flex h-16 shrink-0 items-center gap-3 border-b border-separator-border bg-background-primary-default px-4">
			<Button
				variant="ghost"
				size="small"
				iconOnly
				leadingIcon={RiMenuLine}
				aria-label={m.layout_open_menu()}
				onClick={view.openMobileNav}
				className="lg:hidden"
			/>
			<Button
				variant="ghost"
				size="small"
				iconOnly
				leadingIcon={view.toggleIcon}
				aria-label={view.toggleLabel}
				onClick={view.toggle}
				className="hidden lg:inline-flex"
			/>
			<div className="min-w-0 flex-1">
				<Breadcrumbs />
			</div>
			<ThemeToggle appearance="segmented" size="small" />
		</div>
	)
}
