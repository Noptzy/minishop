import { createRouter } from "@tanstack/react-router"
import { NotFoundPage } from "@web/components/layout/not-found-page"
import { RouteErrorPage } from "@web/components/layout/route-error-page"
import { RoutePending } from "@web/components/layout/route-pending"
import { queryClient } from "@web/libs/tanstack-query"
import { routeTree } from "@web/route-tree.gen"

export const router = createRouter({
	routeTree,
	context: { queryClient, session: null },
	defaultPreload: "intent",
	scrollRestoration: true,
	defaultPendingComponent: RoutePending,
	defaultErrorComponent: RouteErrorPage,
	defaultNotFoundComponent: NotFoundPage,
})

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router
	}
}
