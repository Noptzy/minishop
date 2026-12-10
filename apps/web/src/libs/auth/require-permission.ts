import { redirect } from "@tanstack/react-router"
import type { TPermission } from "@web/libs/auth/permissions"
import { sessionHasPermission, type TSession } from "@web/libs/auth/session"

export function requirePermission(session: TSession | null, permission: TPermission): void {
	if (sessionHasPermission(session, permission)) return
	throw redirect({ to: "/auth/login" })
}
