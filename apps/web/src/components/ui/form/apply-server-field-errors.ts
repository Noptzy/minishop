import type { AnyFormApi } from "@tanstack/react-form"
import { type TFieldErrors, toFieldErrors } from "@web/libs/errors"

function clearWhenEdited(form: AnyFormApi, field: string): void {
	const original = form.getFieldValue(field)
	const subscription = form.store.subscribe(() => {
		if (form.getFieldValue(field) === original) return
		subscription.unsubscribe()
		form.setFieldMeta(field, (meta) => ({
			...meta,
			errorMap: { ...meta.errorMap, onServer: undefined },
		}))
	})
}

export function applyServerFieldErrors(form: AnyFormApi, error: unknown): TFieldErrors {
	const fieldErrors = toFieldErrors(error)

	for (const [field, message] of Object.entries(fieldErrors)) {
		form.setFieldMeta(field, (meta) => ({
			...meta,
			errorMap: { ...meta.errorMap, onServer: message },
		}))
		clearWhenEdited(form, field)
	}

	return fieldErrors
}
