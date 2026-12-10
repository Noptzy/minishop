import { RiSearchLine } from "@remixicon/react"
import { Kbd } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TSidebarSearchProps = {
	isCollapsed: boolean
	onOpen: () => void
}

export function SidebarSearch(props: TSidebarSearchProps): ReactElement {
	return (
		<button
			{...tourAnchor(TOUR_TARGET.search)}
			type="button"
			onClick={props.onOpen}
			aria-label={m.admin_search_open()}
			aria-keyshortcuts="Control+K Meta+K"
			className={cx(
				"mt-3 flex h-9 w-full shrink-0 items-center gap-2 rounded-xl bg-background-secondary-default px-2.5 text-body-regular text-text-secondary outline-none transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
				props.isCollapsed && "justify-center px-0",
			)}
		>
			<RiSearchLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
			{!props.isCollapsed && (
				<>
					<span className="min-w-0 flex-1 truncate text-start">{m.admin_search_open()}</span>
					<Kbd className="shrink-0">Ctrl K</Kbd>
				</>
			)}
		</button>
	)
}
