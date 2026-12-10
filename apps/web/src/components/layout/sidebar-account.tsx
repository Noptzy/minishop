import { RiLogoutBoxRLine } from "@remixicon/react"
import { useAccountMenu } from "@web/components/layout/use-account-menu"
import {
	Avatar,
	Dropdown,
	DropdownGroup,
	DropdownItem,
	DropdownPopover,
	DropdownTrigger,
	TYPOGRAPHY_VARIANT,
	Typography,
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
		<div className="border-t border-separator-border p-3">
			<Dropdown>
				<DropdownTrigger
					aria-label={m.layout_account_menu()}
					className={cx(
						"flex w-full items-center gap-3 rounded-lg p-2 text-start hover:bg-background-secondary-hover",
						props.isCollapsed && "justify-center",
					)}
				>
					<Avatar size="md" initials={view.initials} />
					{!props.isCollapsed && (
						<span className="flex min-w-0 flex-col">
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="truncate">
								{view.name}
							</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.caption} className="truncate">
								{view.email}
							</Typography>
						</span>
					)}
				</DropdownTrigger>
				<DropdownPopover
					aria-label={m.layout_account_menu()}
					placement="top start"
					variant="compact"
				>
					<DropdownGroup>
						<DropdownItem onSelect={view.signOut}>
							<RiLogoutBoxRLine className="size-5 text-foreground-icon-secondary" aria-hidden />
							{view.signOutLabel}
						</DropdownItem>
					</DropdownGroup>
				</DropdownPopover>
			</Dropdown>
		</div>
	)
}
