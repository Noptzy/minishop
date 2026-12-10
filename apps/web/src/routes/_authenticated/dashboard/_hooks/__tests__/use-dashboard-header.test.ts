import { firstName } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-header"
import { describe, expect, it } from "vitest"

describe("firstName", () => {
	it("greets with the first word of the admin name", () => {
		expect(firstName("Admin MiniShop")).toBe("Admin")
		expect(firstName("  Siti   Nurhaliza  ")).toBe("Siti")
	})

	it("returns an empty string without a name", () => {
		expect(firstName(undefined)).toBe("")
		expect(firstName("")).toBe("")
		expect(firstName("   ")).toBe("")
	})
})
