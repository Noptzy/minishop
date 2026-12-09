import { ADMIN_PERMISSIONS, PERMISSIONS } from "@web/libs/auth/permissions"
import { sessionHasPermission } from "@web/libs/auth/session"
import { describe, expect, it } from "vitest"

const session = { admin: { id: "1", name: "Admin", email: "admin@example.com" } }

describe("sessionHasPermission", () => {
	it.each(ADMIN_PERMISSIONS)("lets a signed-in admin use %s", (permission) => {
		expect(sessionHasPermission(session, permission)).toBe(true)
	})

	it.each(ADMIN_PERMISSIONS)("denies %s when nobody is signed in", (permission) => {
		expect(sessionHasPermission(null, permission)).toBe(false)
	})
})

describe("PERMISSIONS", () => {
	it("lists every permission exactly once", () => {
		expect(new Set(ADMIN_PERMISSIONS).size).toBe(ADMIN_PERMISSIONS.length)
		expect(ADMIN_PERMISSIONS).toContain(PERMISSIONS.products.adjustStock)
	})
})
