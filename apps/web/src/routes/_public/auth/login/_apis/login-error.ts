import { isApiProblemError } from "@web/libs/api"
import { extractErrorMessage, PROBLEM_CODE } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"

export function loginErrorMessage(error: unknown): string {
	const isWrongCredentials =
		isApiProblemError(error) && error.problem.code === PROBLEM_CODE.unauthorized

	return isWrongCredentials ? m.login_invalid_credentials() : extractErrorMessage(error)
}
