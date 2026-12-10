import { RiCloseLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { cx } from "@web/utils/cx"
import type { ComponentType, ReactElement } from "react"

type TSidebarBrandProps = {
	isCollapsed: boolean
	isDrawer: boolean
	toggleIcon: ComponentType<{ className?: string }>
	toggleLabel: string
	onToggle: () => void
	onClose: () => void
}

const ICON_BUTTON =
	"flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground-icon-secondary outline-none transition-colors duration-150 hover:bg-background-primary-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"

export function SidebarBrand(props: TSidebarBrandProps): ReactElement {
	const ToggleIcon = props.toggleIcon

	return (
		<div className="flex h-11 shrink-0 items-center justify-between gap-2 px-1">
			<Link
				to="/dashboard"
				onClick={props.onClose}
				className="flex min-w-0 items-center gap-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
			>
				<img
					src="/brand/icon-96.webp"
					alt={props.isCollapsed ? m.app_name() : ""}
					width={36}
					height={36}
					className="size-9 shrink-0 rounded-xl object-contain dark:hidden"
				/>
				<img
					src="/brand/icon-dark-512.webp"
					alt={props.isCollapsed ? m.app_name() : ""}
					width={36}
					height={36}
					className="hidden size-9 shrink-0 rounded-xl object-contain dark:block"
				/>
				{!props.isCollapsed && (
					<span className="flex min-w-0 flex-col">
						<span className="truncate text-headline-semibold text-text-primary">
							{m.app_name()}
						</span>
						<span className="truncate text-caption-1-regular text-text-secondary">
							{m.layout_brand_caption()}
						</span>
					</span>
				)}
			</Link>
			{props.isDrawer && (
				<button
					type="button"
					onClick={props.onClose}
					aria-label={m.layout_close_menu()}
					className={ICON_BUTTON}
				>
					<RiCloseLine className="size-5" aria-hidden />
				</button>
			)}
			{!props.isDrawer && !props.isCollapsed && (
				<button
					type="button"
					onClick={props.onToggle}
					aria-label={props.toggleLabel}
					className={cx(ICON_BUTTON)}
				>
					<ToggleIcon className="size-[18px]" aria-hidden />
				</button>
			)}
		</div>
	)
}
