import type { components } from "@web/libs/api/schema"

export type TProblem = components["schemas"]["Problem"]
export type TProblemCode = TProblem["code"]

export type TPageMeta = {
	page: number
	pageSize: number
	totalPages: number
	isTotalExact: boolean
	hasNext: boolean
}

export class ApiProblemError extends Error {
	readonly problem: TProblem

	constructor(problem: TProblem, fallbackMessage: string) {
		super(fallbackMessage)
		this.name = "ApiProblemError"
		this.problem = problem
	}
}

export function isProblem(value: unknown): value is TProblem {
	return (
		typeof value === "object" &&
		value !== null &&
		"status" in value &&
		typeof value.status === "number" &&
		"code" in value &&
		typeof value.code === "string"
	)
}

export function isApiProblemError(error: unknown): error is ApiProblemError {
	return error instanceof ApiProblemError
}
