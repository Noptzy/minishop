import { RiExpandUpDownLine, RiLogoutBoxRLine } from "@remixicon/react"
import { useAccountMenu } from "@web/components/layout/use-account-menu"
import {
	Dropdown,
	DropdownGroup,
	DropdownItem,
	DropdownPopover,
	DropdownTrigger,
} from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TSidebarAccountProps = {
	isCollapsed: boolean
}

export function SidebarAccount(props: TSidebarAccountProps): ReactElement {
	const view = useAccountMenu()

	return (
		<Dropdown>
			<DropdownTrigger
				aria-label={m.layout_account_menu()}
				className={cx(
					"flex w-full items-center gap-2.5 rounded-xl p-1.5 text-start outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
					props.isCollapsed && "justify-center",
				)}
			>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(image:--gradient-stat-tile-blue) text-body-2-medium text-text-white">
					{view.initials}
				</span>
				{!props.isCollapsed && (
					<>
						<span className="flex min-w-0 flex-1 flex-col">
							<span className="truncate text-body-medium text-text-primary">{view.name}</span>
							<span className="truncate text-caption-1-regular text-text-secondary">
								{view.email}
							</span>
						</span>
						<RiExpandUpDownLine
							className="size-4 shrink-0 text-foreground-icon-secondary"
							aria-hidden
						/>
					</>
				)}
			</DropdownTrigger>
			<DropdownPopover
				aria-label={m.layout_account_menu()}
				placement="top start"
				variant="compact"
				className="w-(--trigger-width) min-w-40"
			>
				<DropdownGroup>
					<DropdownItem onSelect={view.signOut}>
						<RiLogoutBoxRLine className="size-5 text-foreground-icon-secondary" aria-hidden />
						{view.signOutLabel}
					</DropdownItem>
				</DropdownGroup>
			</DropdownPopover>
		</Dropdown>
	)
}
