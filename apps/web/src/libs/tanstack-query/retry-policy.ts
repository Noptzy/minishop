import { isApiProblemError } from "@web/libs/api"
import {
	QUERY_RETRY_BASE_DELAY_MS,
	QUERY_RETRY_LIMIT,
	QUERY_RETRY_MAX_DELAY_MS,
} from "@web/libs/constant"

const FIRST_CLIENT_ERROR_STATUS = 400
const FIRST_SERVER_ERROR_STATUS = 500

export function isClientProblem(error: unknown): boolean {
	if (!isApiProblemError(error)) return false
	const { status } = error.problem
	return status >= FIRST_CLIENT_ERROR_STATUS && status < FIRST_SERVER_ERROR_STATUS
}

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
	return failureCount < QUERY_RETRY_LIMIT && !isClientProblem(error)
}

export function queryRetryDelay(failureCount: number): number {
	return Math.min(QUERY_RETRY_BASE_DELAY_MS * 2 ** failureCount, QUERY_RETRY_MAX_DELAY_MS)
}
