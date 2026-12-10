import type { QueryClient } from "@tanstack/react-query"
import type { TSession } from "@web/libs/auth"

export type TRouterContext = {
	queryClient: QueryClient
	session: TSession | null
}
