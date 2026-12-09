import { Textarea } from "@web/components/ui/base/textarea/textarea"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { visibleFieldError } from "@web/components/ui/form/first-field-error"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import type { ReactElement } from "react"

type TFieldTextareaProps = {
	label: string
	placeholder?: string
	rows?: number
}

export function FieldTextarea(props: TFieldTextareaProps): ReactElement {
	const field = useFieldContext<string>()
	const error = visibleFieldError(field.state.meta)

	return (
		<Textarea
			label={props.label}
			placeholder={props.placeholder}
			rows={props.rows}
			value={field.state.value}
			onChange={field.handleChange}
			onBlur={blurAndValidate(field)}
			isInvalid={error !== null}
			hint={error ?? undefined}
		/>
	)
}
