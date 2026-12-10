import { getRouteApi } from "@tanstack/react-router"
import { LOGIN_REASON } from "@web/routes/_public/auth/login/_schema"

const loginRoute = getRouteApi("/_public/auth/login/")

export function useLoginNotice() {
	const search = loginRoute.useSearch()
	return { isExpired: search.reason === LOGIN_REASON.expired }
}
