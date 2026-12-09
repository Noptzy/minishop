import { useRouter, useRouterState } from "@tanstack/react-router"
import { buildBreadcrumbTrail } from "@web/components/layout/breadcrumb-trail"

const HOME_PATH = "/dashboard"

export function useBreadcrumbs() {
	const router = useRouter()
	const pathname = useRouterState({ select: (state) => state.location.pathname })
	const crumbs = buildBreadcrumbTrail(pathname)
	const lastIndex = crumbs.length - 1

	return {
		crumbs: crumbs.map((crumb, index) => ({ ...crumb, isCurrent: index === lastIndex })),
		goHome: () => router.history.push(HOME_PATH),
		goTo: (path: string) => router.history.push(path),
	}
}
