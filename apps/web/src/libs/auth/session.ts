import type { components } from "@web/libs/api"
import { ADMIN_PERMISSIONS, type TPermission } from "@web/libs/auth/permissions"

export type TAdmin = components["schemas"]["AdminUser"]

export type TSession = { admin: TAdmin }

export function sessionHasPermission(session: TSession | null, permission: TPermission): boolean {
	return session !== null && ADMIN_PERMISSIONS.includes(permission)
}
