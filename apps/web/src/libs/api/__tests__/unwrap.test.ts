import { ApiProblemError } from "@web/libs/api/problem"
import { unwrap, unwrapEmpty, unwrapPage } from "@web/libs/api/unwrap"
import { describe, expect, it } from "vitest"

const meta = { page: 1, pageSize: 10, totalPages: 1, isTotalExact: true, hasNext: false }
const problem = {
	status: 409,
	title: "Conflict",
	code: "CONFLICT",
	requestId: "req-1",
} as const

function response(status: number, headers: Record<string, string> = {}): Response {
	return new Response(null, { status, headers })
}

function catchError(callback: () => unknown): ApiProblemError {
	try {
		callback()
	} catch (error) {
		if (error instanceof ApiProblemError) return error
	}
	throw new Error("Expected an ApiProblemError")
}

describe("unwrap", () => {
	it("returns the data of a successful envelope", () => {
		expect(unwrap({ data: { data: { id: "1" } }, response: response(200) }, "gagal")).toEqual({
			id: "1",
		})
	})

	it("throws the server problem when the response carries one", () => {
		const error = catchError(() => unwrap({ error: problem, response: response(409) }, "gagal"))

		expect(error.problem).toEqual(problem)
		expect(error.message).toBe("gagal")
	})

	it("builds an INTERNAL_ERROR problem when the error body is not a problem", () => {
		const error = catchError(() =>
			unwrap(
				{ error: "<html>boom</html>", response: response(502, { "X-Request-Id": "req-9" }) },
				"gagal",
			),
		)

		expect(error.problem.code).toBe("INTERNAL_ERROR")
		expect(error.problem.status).toBe(502)
		expect(error.problem.requestId).toBe("req-9")
	})

	it("leaves the request id empty when the header is missing", () => {
		const error = catchError(() => unwrap({ error: null, response: response(500) }, "gagal"))

		expect(error.problem.requestId).toBe("")
	})

	it("throws when there is neither data nor error", () => {
		expect(() => unwrap({ response: response(200) }, "gagal")).toThrow(ApiProblemError)
	})
})

describe("unwrapPage", () => {
	it("returns rows and meta", () => {
		const page = unwrapPage(
			{ data: { data: [{ id: "1" }], meta }, response: response(200) },
			"gagal",
		)

		expect(page.rows).toEqual([{ id: "1" }])
		expect(page.meta).toEqual(meta)
	})

	it("returns an empty page without treating it as an error", () => {
		const page = unwrapPage({ data: { data: [], meta }, response: response(200) }, "gagal")

		expect(page.rows).toEqual([])
	})

	it("throws on a failed response", () => {
		expect(() => unwrapPage({ error: problem, response: response(409) }, "gagal")).toThrow(
			ApiProblemError,
		)
	})
})

describe("unwrapEmpty", () => {
	it("accepts a 204", () => {
		expect(() => unwrapEmpty({ response: response(204) }, "gagal")).not.toThrow()
	})

	it("throws when the response is not ok even without a body", () => {
		expect(() => unwrapEmpty({ response: response(500) }, "gagal")).toThrow(ApiProblemError)
	})

	it("throws when an error body exists", () => {
		expect(() => unwrapEmpty({ error: problem, response: response(409) }, "gagal")).toThrow(
			ApiProblemError,
		)
	})
})
