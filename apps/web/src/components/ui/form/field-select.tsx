import { Select, SelectItem } from "@web/components/ui/base/select/select"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import { selectionToValue } from "@web/components/ui/form/selection-to-value"
import type { ReactElement } from "react"

type TFieldSelectOption = { id: string; label: string }

type TFieldSelectProps = {
	label: string
	placeholder?: string
	options: TFieldSelectOption[]
}

export function FieldSelect(props: TFieldSelectProps): ReactElement {
	const field = useFieldContext<string>()

	return (
		<Select
			label={props.label}
			placeholder={props.placeholder}
			value={field.state.value === "" ? null : field.state.value}
			onChange={(key) => field.handleChange(selectionToValue(key))}
			onBlur={blurAndValidate(field)}
			className="w-full"
			triggerClassName="w-full"
		>
			{props.options.map((option) => (
				<SelectItem key={option.id} id={option.id} textValue={option.label}>
					{option.label}
				</SelectItem>
			))}
		</Select>
	)
}
