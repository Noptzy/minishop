import { Select, SelectItem } from "@web/components/ui/base/select/select"
import type { ComponentType, ReactElement } from "react"

export type TFilterOption = { id: string; label: string }

type TFilterSelectProps = {
	label: string
	value: string
	options: TFilterOption[]
	onChange: (optionId: string) => void
	icon?: ComponentType<{ className?: string }>
}

export function FilterSelect(props: TFilterSelectProps): ReactElement {
	const Icon = props.icon

	return (
		<Select
			aria-label={props.label}
			size="sm"
			value={props.value}
			onChange={(key) => props.onChange(String(key))}
			renderValue={() => (
				<span className="flex items-center gap-2">
					{Icon && <Icon className="size-4 shrink-0 text-foreground-icon-secondary" />}
					<span className="text-text-tertiary">{props.label}</span>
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
