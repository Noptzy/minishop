import { RiExternalLinkLine, RiStore2Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import type { TNavTarget } from "@web/components/layout/nav-items"
import type { TNavCount } from "@web/components/layout/to-nav-counts"
import { Guard, NavTooltip } from "@web/components/ui"
import type { TPermission } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { cx } from "@web/utils/cx"
import type { ComponentType, ReactElement } from "react"

type TSidebarNavItem = {
	id: string
	to: TNavTarget
	label: string
	ariaLabel: string
	icon: ComponentType<{ className?: string }>
	permission: TPermission
	count?: TNavCount
}

type TSidebarNavProps = {
	items: TSidebarNavItem[]
	isCollapsed: boolean
	onNavigate: () => void
}

const ROW = cx(
	"group flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-body-medium text-text-secondary outline-none transition-colors duration-150",
	"hover:bg-background-primary-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
)

const ACTIVE = cx(
	"data-[status=active]:bg-button-primary data-[status=active]:text-text-white data-[status=active]:shadow-nav-selected",
	"data-[status=active]:hover:bg-button-primary data-[status=active]:hover:text-text-white",
)

function SectionLabel(props: { label: string; isCollapsed: boolean }): ReactElement | null {
	if (props.isCollapsed) return null
	return <p className="mt-5 px-2.5 text-caption-1-medium text-text-secondary">{props.label}</p>
}

export function SidebarNav(props: TSidebarNavProps): ReactElement {
	return (
		<div className="flex flex-col">
			<SectionLabel label={m.layout_section_menu()} isCollapsed={props.isCollapsed} />
			<nav
				{...tourAnchor(TOUR_TARGET.nav)}
				aria-label={m.layout_navigation()}
				className={cx("flex flex-col gap-0.5", props.isCollapsed ? "mt-5" : "mt-1.5")}
			>
				{props.items.map((item) => (
					<Guard key={item.id} permissions={[item.permission]}>
						<NavTooltip label={item.label} isEnabled={props.isCollapsed}>
							<Link
								to={item.to}
								onClick={props.onNavigate}
								aria-label={item.ariaLabel}
								className={cx(ROW, ACTIVE, props.isCollapsed && "justify-center px-0")}
							>
								<item.icon className="size-[18px] shrink-0 text-foreground-icon-secondary group-data-[status=active]:text-text-white" />
								{!props.isCollapsed && (
									<span className="min-w-0 flex-1 truncate">{item.label}</span>
								)}
								{!props.isCollapsed && item.count && (
									<span
										className={cx(
											"shrink-0 rounded-full px-2 py-0.5 text-caption-1-medium tabular-nums",
											item.count.isNew && "bg-badge-new-background text-badge-new-text",
											!item.count.isNew && "bg-badge-neutral-background text-text-secondary",
											"group-data-[status=active]:bg-background-primary-default/20 group-data-[status=active]:text-text-white",
										)}
									>
										{item.count.text}
									</span>
								)}
							</Link>
						</NavTooltip>
					</Guard>
				))}
			</nav>
			<SectionLabel label={m.layout_section_store()} isCollapsed={props.isCollapsed} />
			<div className={cx("flex flex-col gap-0.5", props.isCollapsed ? "mt-2" : "mt-1.5")}>
				<NavTooltip label={m.layout_view_store()} isEnabled={props.isCollapsed}>
					<a
						href="/"
						target="_blank"
						rel="noreferrer"
						aria-label={m.layout_view_store()}
						className={cx(ROW, props.isCollapsed && "justify-center px-0")}
					>
						<RiStore2Line
							className="size-[18px] shrink-0 text-foreground-icon-secondary"
							aria-hidden
						/>
						{!props.isCollapsed && (
							<>
								<span className="min-w-0 flex-1 truncate">{m.layout_view_store()}</span>
								<RiExternalLinkLine
									className="size-4 shrink-0 text-foreground-icon-tertiary"
									aria-hidden
								/>
							</>
						)}
					</a>
				</NavTooltip>
			</div>
		</div>
	)
}
