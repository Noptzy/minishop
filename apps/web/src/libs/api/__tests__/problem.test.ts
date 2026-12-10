import { ApiProblemError, isApiProblemError, isProblem } from "@web/libs/api/problem"
import { describe, expect, it } from "vitest"

const validProblem = {
	status: 422,
	title: "Unprocessable Entity",
	code: "VALIDATION_FAILED",
	requestId: "01JD",
} as const

describe("isProblem", () => {
	it("accepts an object with a numeric status and a string code", () => {
		expect(isProblem(validProblem)).toBe(true)
	})

	it.each([null, undefined, "VALIDATION_FAILED", 422, [], {}])("rejects %j", (value) => {
		expect(isProblem(value)).toBe(false)
	})

	it("rejects a numeric code", () => {
		expect(isProblem({ status: 500, code: 500 })).toBe(false)
	})

	it("rejects a string status", () => {
		expect(isProblem({ status: "500", code: "INTERNAL_ERROR" })).toBe(false)
	})
})

describe("ApiProblemError", () => {
	it("keeps the problem and uses the fallback message", () => {
		const error = new ApiProblemError(validProblem, "Gagal memuat")

		expect(error.problem).toBe(validProblem)
		expect(error.message).toBe("Gagal memuat")
		expect(error.name).toBe("ApiProblemError")
	})

	it("is recognised by isApiProblemError but plain errors are not", () => {
		expect(isApiProblemError(new ApiProblemError(validProblem, "x"))).toBe(true)
		expect(isApiProblemError(new Error("x"))).toBe(false)
		expect(isApiProblemError(validProblem)).toBe(false)
		expect(isApiProblemError(undefined)).toBe(false)
	})
})
