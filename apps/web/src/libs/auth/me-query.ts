import { type QueryClient, queryOptions } from "@tanstack/react-query"
import { api, isApiProblemError, readToken, unwrap } from "@web/libs/api"
import type { TAdmin, TSession } from "@web/libs/auth/session"
import { PROBLEM_CODE } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import { loadQueryData } from "@web/libs/tanstack-query"

const ME_STALE_TIME_MS = 60_000

export const authKeys = {
	all: ["auth"] as const,
	me: () => [...authKeys.all, "me"] as const,
	signIn: () => [...authKeys.all, "sign-in"] as const,
	signOut: () => [...authKeys.all, "sign-out"] as const,
}

export function meQueryOptions() {
	return queryOptions({
		queryKey: authKeys.me(),
		queryFn: async () => unwrap<TAdmin>(await api.GET("/v1/admin/me"), m.auth_load_failed()),
		retry: false,
		staleTime: ME_STALE_TIME_MS,
	})
}

function isUnauthorized(error: unknown): boolean {
	return isApiProblemError(error) && error.problem.code === PROBLEM_CODE.unauthorized
}

export async function resolveSession(queryClient: QueryClient): Promise<TSession | null> {
	if (readToken() === null) return null

	try {
		const admin = await loadQueryData(queryClient, meQueryOptions())
		return { admin }
	} catch (error) {
		if (isUnauthorized(error)) return null
		throw error
	}
}
