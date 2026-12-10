import {
	createChangeHandler,
	groupThousands,
	onlyDigits,
} from "@web/components/ui/form/field-change"
import { describe, expect, it, vi } from "vitest"

describe("onlyDigits", () => {
	it("drops dots, letters, spaces and signs", () => {
		expect(onlyDigits("Rp 90.000,50-x")).toBe("9000050")
	})

	it("returns an empty string when nothing is a digit", () => {
		expect(onlyDigits("abc.,")).toBe("")
	})
})

describe("groupThousands", () => {
	it("puts a dot every three digits from the right", () => {
		expect(groupThousands("90000")).toBe("90.000")
		expect(groupThousands("1234567")).toBe("1.234.567")
	})

	it("leaves short numbers and the empty string alone", () => {
		expect(groupThousands("")).toBe("")
		expect(groupThousands("0")).toBe("0")
		expect(groupThousands("999")).toBe("999")
	})

	it("groups a number longer than a safe integer without losing a digit", () => {
		expect(groupThousands("123456789012345678901")).toBe("123.456.789.012.345.678.901")
	})
})

describe("createChangeHandler", () => {
	it("hands the raw text over when digits are not enforced", () => {
		const handleChange = vi.fn()

		createChangeHandler(handleChange, false)("a1.b")

		expect(handleChange).toHaveBeenCalledWith("a1.b")
	})

	it("strips the grouping dots again before the form stores the value", () => {
		const handleChange = vi.fn()

		createChangeHandler(handleChange, true)("90.000")

		expect(handleChange).toHaveBeenCalledWith("90000")
	})

	it("treats an undefined flag as not enforced", () => {
		const handleChange = vi.fn()

		createChangeHandler(handleChange, undefined)("x")

		expect(handleChange).toHaveBeenCalledWith("x")
	})
})
