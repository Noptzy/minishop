import { createFormHook } from "@tanstack/react-form"
import { FieldInput } from "@web/components/ui/form/field-input"
import { FieldPassword } from "@web/components/ui/form/field-password"
import { FieldRating } from "@web/components/ui/form/field-rating"
import { FieldSelect } from "@web/components/ui/form/field-select"
import { FieldTextarea } from "@web/components/ui/form/field-textarea"
import { fieldContext, formContext } from "@web/components/ui/form/form-contexts"
import { SubmitButton } from "@web/components/ui/form/submit-button"

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: { FieldInput, FieldPassword, FieldRating, FieldSelect, FieldTextarea },
	formComponents: { SubmitButton },
})
