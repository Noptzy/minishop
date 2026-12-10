import { useRouterState } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"

const ADMIN_PREFIXES = ["/dashboard", "/products", "/orders", "/audit"]

export function isAdminPath(pathname: string): boolean {
	return ADMIN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function useNotFound() {
	const pathname = useRouterState({ select: (state) => state.location.pathname })

	if (isAdminPath(pathname)) {
		return {
			description: m.not_found_description(),
			actionLabel: m.not_found_action(),
			href: "/dashboard",
		}
	}

	return {
		description: m.not_found_store_description(),
		actionLabel: m.not_found_store_action(),
		href: "/",
	}
}
