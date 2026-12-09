import { useRouteContext } from "@tanstack/react-router"
import type { TPermission } from "@web/libs/auth/permissions"
import { sessionHasPermission } from "@web/libs/auth/session"

export function useAuth() {
	const session = useRouteContext({ from: "__root__", select: (context) => context.session })

	return {
		session,
		hasPermission: (permission: TPermission) => sessionHasPermission(session, permission),
	}
}
