import { PERMISSIONS } from "@web/libs/auth/permissions"
import { requirePermission } from "@web/libs/auth/require-permission"
import { describe, expect, it } from "vitest"

const session = { admin: { id: "1", name: "Admin", email: "admin@example.com" } }

describe("requirePermission", () => {
	it("passes silently for an admin", () => {
		expect(() => requirePermission(session, PERMISSIONS.products.list)).not.toThrow()
	})

	it("redirects to login without a session", () => {
		let thrown: unknown
		try {
			requirePermission(null, PERMISSIONS.products.list)
		} catch (error) {
			thrown = error
		}

		expect(thrown).toMatchObject({ options: { to: "/auth/login" } })
	})
})
