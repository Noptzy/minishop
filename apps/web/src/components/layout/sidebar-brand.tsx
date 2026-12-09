import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TSidebarBrandProps = {
	isCollapsed: boolean
}

export function SidebarBrand(props: TSidebarBrandProps): ReactElement {
	return (
		<div className="flex h-16 shrink-0 items-center justify-center border-b border-separator-border px-4">
			{props.isCollapsed && (
				<img
					src="/brand/icon-48.webp"
					alt={m.app_name()}
					width={32}
					height={32}
					className="size-8 object-contain"
				/>
			)}
			{!props.isCollapsed && (
				<>
					<img
						src="/brand/logo.webp"
						alt={m.app_name()}
						width={140}
						height={32}
						className="h-8 w-auto object-contain dark:hidden"
					/>
					<img
						src="/brand/logo-dark.webp"
						alt={m.app_name()}
						width={140}
						height={32}
						className="hidden h-8 w-auto object-contain dark:block"
					/>
				</>
			)}
		</div>
	)
}
