import { Link } from "@tanstack/react-router"
import type { TNavTarget } from "@web/components/layout/nav-items"
import { Guard, NavTooltip } from "@web/components/ui"
import type { TPermission } from "@web/libs/auth"
import { cx } from "@web/utils/cx"
import type { ComponentType, ReactElement } from "react"

type TSidebarNavItem = {
	id: string
	to: TNavTarget
	label: string
	icon: ComponentType<{ className?: string }>
	permission: TPermission
}

type TSidebarNavProps = {
	items: TSidebarNavItem[]
	isCollapsed: boolean
	onNavigate: () => void
}

export function SidebarNav(props: TSidebarNavProps): ReactElement {
	return (
		<nav className="flex flex-col gap-1 px-3 py-4">
			{props.items.map((item) => (
				<Guard key={item.id} permissions={[item.permission]}>
					<NavTooltip label={item.label} isEnabled={props.isCollapsed}>
						<Link
							to={item.to}
							onClick={props.onNavigate}
							aria-label={item.label}
							className={cx(
								"group flex h-10 items-center gap-3 rounded-lg px-3 text-body-medium text-text-secondary outline-none transition-colors",
								"hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
								"data-[status=active]:bg-text-primary data-[status=active]:text-background-full",
								props.isCollapsed && "justify-center px-0",
							)}
						>
							<item.icon className="size-5 shrink-0 group-data-[status=active]:text-accent-400" />
							{!props.isCollapsed && <span className="truncate">{item.label}</span>}
						</Link>
					</NavTooltip>
				</Guard>
			))}
		</nav>
	)
}
