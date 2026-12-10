import { firstFieldError, visibleFieldError } from "@web/components/ui/form/first-field-error"
import { describe, expect, it } from "vitest"

describe("firstFieldError", () => {
	it("returns the first non empty message from strings or error objects", () => {
		expect(firstFieldError(["Wajib diisi", "Terlalu pendek"])).toBe("Wajib diisi")
		expect(firstFieldError([{ message: "Format salah" }])).toBe("Format salah")
		expect(firstFieldError(["", { message: "Kedua" }])).toBe("Kedua")
	})

	it.each([[[]], [[undefined]], [[null, 42, {}]], [[{ message: 5 }]], [[""]]])(
		"returns null when there is nothing to show for %j",
		(errors) => {
			expect(firstFieldError(errors)).toBeNull()
		},
	)
})

describe("visibleFieldError", () => {
	it("hides errors of a field the user has not touched yet", () => {
		expect(visibleFieldError({ isTouched: false, errors: ["Wajib diisi"] })).toBeNull()
	})

	it("shows the error once the field was touched", () => {
		expect(visibleFieldError({ isTouched: true, errors: ["Wajib diisi"] })).toBe("Wajib diisi")
	})

	it("shows nothing for a touched field without errors", () => {
		expect(visibleFieldError({ isTouched: true, errors: [] })).toBeNull()
	})
})
