import { ApiProblemError, type TProblem } from "@web/libs/api"
import {
	isClientProblem,
	queryRetryDelay,
	shouldRetryQuery,
} from "@web/libs/tanstack-query/retry-policy"
import { describe, expect, it } from "vitest"

function problemWithStatus(status: number): ApiProblemError {
	const problem: TProblem = { status, title: "x", code: "INTERNAL_ERROR", requestId: "r" }
	return new ApiProblemError(problem, "x")
}

describe("isClientProblem", () => {
	it.each([400, 401, 404, 422, 429, 499])("treats %i as a client problem", (status) => {
		expect(isClientProblem(problemWithStatus(status))).toBe(true)
	})

	it.each([200, 399, 500, 503])("does not treat %i as a client problem", (status) => {
		expect(isClientProblem(problemWithStatus(status))).toBe(false)
	})

	it("does not treat plain errors as client problems", () => {
		expect(isClientProblem(new TypeError("Failed to fetch"))).toBe(false)
	})
})

describe("shouldRetryQuery", () => {
	it("retries a server error twice and then stops", () => {
		const error = problemWithStatus(503)

		expect(shouldRetryQuery(0, error)).toBe(true)
		expect(shouldRetryQuery(1, error)).toBe(true)
		expect(shouldRetryQuery(2, error)).toBe(false)
	})

	it("never retries a client error", () => {
		expect(shouldRetryQuery(0, problemWithStatus(404))).toBe(false)
		expect(shouldRetryQuery(0, problemWithStatus(422))).toBe(false)
	})

	it("retries network failures", () => {
		expect(shouldRetryQuery(0, new TypeError("Failed to fetch"))).toBe(true)
	})
})

describe("queryRetryDelay", () => {
	it("backs off exponentially", () => {
		expect(queryRetryDelay(0)).toBe(1000)
		expect(queryRetryDelay(1)).toBe(2000)
		expect(queryRetryDelay(2)).toBe(4000)
	})

	it("never exceeds the cap", () => {
		expect(queryRetryDelay(10)).toBe(8000)
		expect(queryRetryDelay(1000)).toBe(8000)
	})
})
