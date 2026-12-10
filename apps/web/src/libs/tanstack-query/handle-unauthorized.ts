import { clearToken, isApiProblemError, readToken } from "@web/libs/api"
import { PROBLEM_CODE } from "@web/libs/errors"

export const SESSION_EXPIRED_PATH = "/auth/login?reason=expired"

export function handleUnauthorized(error: unknown): void {
	if (!isApiProblemError(error)) return
	if (error.problem.code !== PROBLEM_CODE.unauthorized) return
	if (readToken() === null) return

	clearToken()
	window.location.assign(SESSION_EXPIRED_PATH)
}
