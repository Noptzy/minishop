import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { handleUnauthorized } from "@web/libs/tanstack-query/handle-unauthorized"
import { queryRetryDelay, shouldRetryQuery } from "@web/libs/tanstack-query/retry-policy"

export function createQueryClient(): QueryClient {
	return new QueryClient({
		queryCache: new QueryCache({ onError: handleUnauthorized }),
		mutationCache: new MutationCache({ onError: handleUnauthorized }),
		defaultOptions: {
			queries: {
				staleTime: QUERY_STALE_TIME_MS,
				refetchOnWindowFocus: false,
				retry: shouldRetryQuery,
				retryDelay: queryRetryDelay,
			},
			mutations: { retry: false },
		},
	})
}

export const queryClient = createQueryClient()
