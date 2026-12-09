import type { AnyFormApi } from "@tanstack/react-form"
import { type TFieldErrors, toFieldErrors } from "@web/libs/errors"

export function applyServerFieldErrors(form: AnyFormApi, error: unknown): TFieldErrors {
	const fieldErrors = toFieldErrors(error)

	for (const [field, message] of Object.entries(fieldErrors)) {
		form.setFieldMeta(field, (meta) => ({
			...meta,
			errorMap: { ...meta.errorMap, onServer: message },
		}))
	}

	return fieldErrors
}
