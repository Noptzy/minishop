import type { TAdminSearchItem } from "@web/components/layout/to-admin-search-items"
import type { ReactElement } from "react"
import { MenuItem } from "react-aria-components"

type TAdminSearchItemProps = {
	item: TAdminSearchItem
}

export function AdminSearchItem(props: TAdminSearchItemProps): ReactElement {
	const Icon = props.item.icon

	return (
		<MenuItem
			id={props.item.id}
			textValue={props.item.textValue}
			className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 outline-none transition-colors data-[focused]:bg-background-secondary-hover"
		>
			<span
				aria-hidden
				className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200"
			>
				<Icon className="size-5" />
			</span>
			<span className="flex min-w-0 flex-col">
				<span className="truncate text-body-medium text-text-primary">{props.item.label}</span>
				<span className="truncate text-body-regular text-text-tertiary">
					{props.item.description}
				</span>
			</span>
		</MenuItem>
	)
}
