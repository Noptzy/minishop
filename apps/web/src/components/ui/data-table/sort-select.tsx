import { RiArrowUpDownLine } from "@remixicon/react"
import { Select, SelectItem } from "@web/components/ui/base/select/select"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export type TSortOption = { id: string; label: string }

type TSortSelectProps = {
	options: TSortOption[]
	value: string
	onChange: (optionId: string) => void
	triggerClassName?: string
}

export function SortSelect(props: TSortSelectProps): ReactElement {
	return (
		<Select
			aria-label={m.list_sort_label()}
			size="sm"
			triggerClassName={props.triggerClassName}
			value={props.value}
			onChange={(key) => props.onChange(String(key))}
			renderValue={() => (
				<span className="flex items-center gap-2">
					<RiArrowUpDownLine className="size-4 shrink-0 text-foreground-icon-secondary" />
					<span className="text-text-primary">
						{props.options.find((option) => option.id === props.value)?.label}
					</span>
				</span>
			)}
		>
			{props.options.map((option) => (
				<SelectItem key={option.id} id={option.id} textValue={option.label}>
					{option.label}
				</SelectItem>
			))}
		</Select>
	)
}
