import { Input } from "@web/components/ui/base/input/input"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { createChangeHandler, groupThousands } from "@web/components/ui/form/field-change"
import { visibleFieldError } from "@web/components/ui/form/first-field-error"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import type { ComponentType, ReactElement } from "react"

type TFieldInputProps = {
	label: string
	type?: "text" | "email" | "tel" | "url"
	placeholder?: string
	autoComplete?: string
	inputMode?: "text" | "numeric" | "tel"
	isDigitsOnly?: boolean
	isThousandsGrouped?: boolean
	autoFocus?: boolean
	icon?: ComponentType<{ className?: string }>
	isLabelHidden?: boolean
	fieldClassName?: string
}

export function FieldInput(props: TFieldInputProps): ReactElement {
	const field = useFieldContext<string>()
	const error = visibleFieldError(field.state.meta)

	return (
		<Input
			label={props.isLabelHidden ? undefined : props.label}
			aria-label={props.isLabelHidden ? props.label : undefined}
			fieldClassName={props.fieldClassName}
			type={props.type}
			placeholder={props.placeholder}
			autoComplete={props.autoComplete}
			inputMode={props.inputMode}
			autoFocus={props.autoFocus}
			leadingIcon={props.icon}
			value={props.isThousandsGrouped ? groupThousands(field.state.value) : field.state.value}
			onChange={createChangeHandler(
				field.handleChange,
				props.isDigitsOnly || props.isThousandsGrouped,
			)}
			onBlur={blurAndValidate(field)}
			isInvalid={error !== null}
			errorMessage={error ?? undefined}
		/>
	)
}
