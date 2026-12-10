import { ApiProblemError, isProblem, type TPageMeta, type TProblem } from "@web/libs/api/problem"

type TFailure = { error?: unknown; response: Response }
type TResult<TBody> = TFailure & { data?: TBody }
type TEnvelope<TItem> = { data: TItem }
type TPageEnvelope<TItem> = { data: TItem[]; meta: TPageMeta }

export type TPage<TItem> = { rows: TItem[]; meta: TPageMeta }

function toProblem(failure: TFailure): TProblem {
	if (isProblem(failure.error)) return failure.error
	return {
		status: failure.response.status,
		title: failure.response.statusText,
		code: "INTERNAL_ERROR",
		requestId: failure.response.headers.get("X-Request-Id") ?? "",
	}
}

function toError(failure: TFailure, fallbackMessage: string): ApiProblemError {
	return new ApiProblemError(toProblem(failure), fallbackMessage)
}

export function unwrap<TItem>(result: TResult<TEnvelope<TItem>>, fallbackMessage: string): TItem {
	if (result.error !== undefined || result.data === undefined) {
		throw toError(result, fallbackMessage)
	}
	return result.data.data
}

export function unwrapPage<TItem>(
	result: TResult<TPageEnvelope<TItem>>,
	fallbackMessage: string,
): TPage<TItem> {
	if (result.error !== undefined || result.data === undefined) {
		throw toError(result, fallbackMessage)
	}
	return { rows: result.data.data, meta: result.data.meta }
}

export function unwrapEmpty(result: TFailure, fallbackMessage: string): void {
	if (result.error !== undefined || !result.response.ok) {
		throw toError(result, fallbackMessage)
	}
}
