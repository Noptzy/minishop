import { isApiProblemError } from "@web/libs/api"
import { FIELD_ERROR_CODE } from "@web/libs/errors/problem-codes"
import { m } from "@web/libs/paraglide"
import { match } from "ts-pattern"

export type TFieldErrors = Record<string, string>

const BODY_LOCATION_PREFIX = "body."

export function fieldErrorMessage(code: string): string {
	return match(code)
		.with(FIELD_ERROR_CODE.required, () => m.field_required())
		.with(FIELD_ERROR_CODE.min, () => m.field_min())
		.with(FIELD_ERROR_CODE.max, () => m.field_max())
		.with(FIELD_ERROR_CODE.email, () => m.field_email())
		.with(FIELD_ERROR_CODE.url, () => m.field_url())
		.with(FIELD_ERROR_CODE.distinct, () => m.field_distinct())
		.with(FIELD_ERROR_CODE.integer, () => m.field_integer())
		.with(FIELD_ERROR_CODE.exists, () => m.field_exists())
		.with(FIELD_ERROR_CODE.isIn, () => m.field_in())
		.with(FIELD_ERROR_CODE.array, () => m.field_array())
		.with(FIELD_ERROR_CODE.insufficientStock, () => m.field_insufficient_stock())
		.otherwise(() => m.field_invalid())
}

export function toFieldName(location: string): string | null {
	if (!location.startsWith(BODY_LOCATION_PREFIX)) return null
	const [field] = location.slice(BODY_LOCATION_PREFIX.length).split(".")
	return field === undefined || field === "" ? null : field
}

export function toFieldErrors(error: unknown): TFieldErrors {
	if (!isApiProblemError(error)) return {}
	const fieldErrors: TFieldErrors = {}

	for (const item of error.problem.errors ?? []) {
		const field = toFieldName(item.location)
		if (field !== null && fieldErrors[field] === undefined) {
			fieldErrors[field] = fieldErrorMessage(item.code)
		}
	}

	return fieldErrors
}
