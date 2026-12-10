import type { QueryClient, QueryExecuteOptions, QueryKey } from "@tanstack/react-query"

export function loadQueryData<TQueryFnData, TError, TData, TQueryData, TQueryKey extends QueryKey>(
	queryClient: QueryClient,
	options: QueryExecuteOptions<TQueryFnData, TError, TData, TQueryData, TQueryKey>,
): Promise<TData> {
	return queryClient.query({ ...options, staleTime: "static" })
}
