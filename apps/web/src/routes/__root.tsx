import { createRootRouteWithContext, Outlet } from "@tanstack/react-router"
import { resolveSession } from "@web/libs/auth"
import type { TRouterContext } from "@web/libs/router"

export const Route = createRootRouteWithContext<TRouterContext>()({
	beforeLoad: async ({ context }) => ({ session: await resolveSession(context.queryClient) }),
	component: Outlet,
})
