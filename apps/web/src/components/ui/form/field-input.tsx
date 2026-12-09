import { Input } from "@web/components/ui/base/input/input"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { createChangeHandler } from "@web/components/ui/form/field-change"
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
	autoFocus?: boolean
	icon?: ComponentType<{ className?: string }>
}

export function FieldInput(props: TFieldInputProps): ReactElement {
	const field = useFieldContext<string>()
	const error = visibleFieldError(field.state.meta)

	return (
		<Input
			label={props.label}
			type={props.type}
			placeholder={props.placeholder}
			autoComplete={props.autoComplete}
			inputMode={props.inputMode}
			autoFocus={props.autoFocus}
			leadingIcon={props.icon}
			value={field.state.value}
			onChange={createChangeHandler(field.handleChange, props.isDigitsOnly)}
			onBlur={blurAndValidate(field)}
			isInvalid={error !== null}
			errorMessage={error ?? undefined}
		/>
	)
}
