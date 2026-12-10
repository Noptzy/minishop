import { ApiProblemError } from "@web/libs/api"
import { isMissingOrder } from "@web/routes/_store/pesanan/_hooks/is-missing-order"
import { describe, expect, it } from "vitest"

function problem(code: string, status: number): ApiProblemError {
	return new ApiProblemError({ status, title: "x", code, requestId: "r" } as never, "x")
}

describe("isMissingOrder", () => {
	it("is true when the server says the order does not exist", () => {
		expect(isMissingOrder(problem("NOT_FOUND", 404))).toBe(true)
	})

	it.each([
		["a server failure", problem("INTERNAL_ERROR", 500)],
		["a busy server", problem("UNAVAILABLE", 503)],
		["a validation problem", problem("VALIDATION_FAILED", 422)],
		["a plain error", new Error("NOT_FOUND")],
		["null", null],
		["undefined", undefined],
		["a string", "NOT_FOUND"],
	])("is false for %s, so a retry is still offered", (_name, error) => {
		expect(isMissingOrder(error)).toBe(false)
	})
})
