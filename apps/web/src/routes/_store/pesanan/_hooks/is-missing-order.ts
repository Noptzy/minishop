import { isApiProblemError } from "@web/libs/api"
import { PROBLEM_CODE } from "@web/libs/errors"

export function isMissingOrder(error: unknown): boolean {
	return isApiProblemError(error) && error.problem.code === PROBLEM_CODE.notFound
}
