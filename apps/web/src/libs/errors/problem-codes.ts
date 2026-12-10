import type { TProblemCode } from "@web/libs/api"

export const PROBLEM_CODE = {
	unauthorized: "UNAUTHORIZED",
	forbidden: "FORBIDDEN",
	notFound: "NOT_FOUND",
	badRequest: "BAD_REQUEST",
	validationFailed: "VALIDATION_FAILED",
	conflict: "CONFLICT",
	tooManyRequests: "TOO_MANY_REQUESTS",
	unavailable: "UNAVAILABLE",
	internalError: "INTERNAL_ERROR",
} as const satisfies Record<string, TProblemCode>

export const FIELD_ERROR_CODE = {
	required: "REQUIRED",
	min: "MIN",
	max: "MAX",
	email: "EMAIL",
	url: "URL",
	distinct: "DISTINCT",
	integer: "INTEGER",
	exists: "EXISTS",
	isIn: "IN",
	array: "ARRAY",
	mimetypes: "MIMETYPES",
	dimensions: "DIMENSIONS",
	insufficientStock: "INSUFFICIENT_STOCK",
} as const
