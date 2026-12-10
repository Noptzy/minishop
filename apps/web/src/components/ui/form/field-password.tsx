import { useSelector } from "@tanstack/react-form"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { visibleFieldError } from "@web/components/ui/form/first-field-error"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import { PasswordInput } from "@web/components/ui/form/password-input"
import type { ReactElement } from "react"

type TFieldPasswordProps = {
	label: string
	autoComplete: "current-password" | "new-password"
	placeholder?: string
	isLabelHidden?: boolean
	fieldClassName?: string
}

export function FieldPassword(props: TFieldPasswordProps): ReactElement {
	const field = useFieldContext<string>()
	const submissionAttempts = useSelector(field.form.store, (state) => state.submissionAttempts)

	return (
		<PasswordInput
			key={submissionAttempts}
			label={props.label}
			autoComplete={props.autoComplete}
			placeholder={props.placeholder}
			isLabelHidden={props.isLabelHidden}
			fieldClassName={props.fieldClassName}
			value={field.state.value}
			errorMessage={visibleFieldError(field.state.meta) ?? undefined}
			onChange={field.handleChange}
			onBlur={blurAndValidate(field)}
		/>
	)
}
