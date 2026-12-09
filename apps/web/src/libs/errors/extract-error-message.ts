import { isApiProblemError } from "@web/libs/api"
import { PROBLEM_CODE } from "@web/libs/errors/problem-codes"
import { m } from "@web/libs/paraglide"
import { match } from "ts-pattern"

export function extractErrorMessage(error: unknown): string {
	if (!isApiProblemError(error)) {
		return error instanceof TypeError ? m.error_network() : m.error_generic()
	}

	return match(error.problem.code)
		.with(PROBLEM_CODE.unauthorized, () => m.error_session_expired())
		.with(PROBLEM_CODE.forbidden, () => m.error_forbidden())
		.with(PROBLEM_CODE.notFound, () => m.error_not_found())
		.with(PROBLEM_CODE.validationFailed, () => m.error_validation())
		.with(PROBLEM_CODE.conflict, () => m.error_conflict())
		.with(PROBLEM_CODE.tooManyRequests, () => m.error_too_many_requests())
		.with(PROBLEM_CODE.unavailable, () => m.error_unavailable())
		.with(PROBLEM_CODE.badRequest, PROBLEM_CODE.internalError, () => m.error_generic())
		.exhaustive()
}

export function extractRequestId(error: unknown): string | null {
	if (!isApiProblemError(error)) return null
	return error.problem.requestId === "" ? null : error.problem.requestId
}
