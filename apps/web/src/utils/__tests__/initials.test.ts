import { toInitials } from "@web/utils/initials"
import { describe, expect, it } from "vitest"

describe("toInitials", () => {
	it("takes the first letter of the first two words", () => {
		expect(toInitials("Budi Santoso")).toBe("BS")
		expect(toInitials("budi santoso wijaya")).toBe("BS")
	})

	it("handles a single word", () => {
		expect(toInitials("Admin")).toBe("A")
	})

	it("ignores extra whitespace", () => {
		expect(toInitials("  Budi    Santoso  ")).toBe("BS")
	})

	it.each([undefined, "", "   "])("returns an empty string for %j", (value) => {
		expect(toInitials(value)).toBe("")
	})

	it("keeps emoji and unicode names intact", () => {
		expect(toInitials("Ünal Çelik")).toBe("ÜÇ")
	})
})
