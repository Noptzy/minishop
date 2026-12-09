import { createAbortError, isAbortError } from "@web/libs/image-upload/abort-error"
import { describe, expect, it } from "vitest"

describe("abort errors", () => {
	it("recognises the error it creates", () => {
		expect(isAbortError(createAbortError())).toBe(true)
	})

	it.each([new Error("AbortError"), new TypeError("network"), "AbortError", null, undefined])(
		"does not mistake %j for an abort",
		(value) => {
			expect(isAbortError(value)).toBe(false)
		},
	)

	it("does not mistake another DOMException for an abort", () => {
		expect(isAbortError(new DOMException("slow", "TimeoutError"))).toBe(false)
	})
})
