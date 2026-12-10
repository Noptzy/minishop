import { ApiProblemError, type TProblem } from "@web/libs/api"
import { extractErrorMessage, extractRequestId } from "@web/libs/errors/extract-error-message"
import { PROBLEM_CODE } from "@web/libs/errors/problem-codes"
import { describe, expect, it } from "vitest"

const SERVER_TEXT = "SQLSTATE[23505]: Unique violation at /var/www/app"

function problemError(code: TProblem["code"], requestId = "req-1"): ApiProblemError {
	return new ApiProblemError({ status: 400, title: SERVER_TEXT, code, requestId }, SERVER_TEXT)
}

describe("extractErrorMessage", () => {
	it.each(Object.values(PROBLEM_CODE))("maps %s to Indonesian copy without server text", (code) => {
		const message = extractErrorMessage(problemError(code))

		expect(message.length).toBeGreaterThan(10)
		expect(message).not.toContain("SQLSTATE")
		expect(message).not.toContain("/var/www")
		expect(message).not.toContain(code)
	})

	it("gives every code its own message except the two generic ones", () => {
		const codes = Object.values(PROBLEM_CODE).filter(
			(code) => code !== PROBLEM_CODE.badRequest && code !== PROBLEM_CODE.internalError,
		)
		const messages = codes.map((code) => extractErrorMessage(problemError(code)))

		expect(new Set(messages).size).toBe(codes.length)
	})

	it("treats BAD_REQUEST and INTERNAL_ERROR as the same generic message", () => {
		expect(extractErrorMessage(problemError(PROBLEM_CODE.badRequest))).toBe(
			extractErrorMessage(problemError(PROBLEM_CODE.internalError)),
		)
	})

	it("explains a network failure when fetch throws a TypeError", () => {
		expect(extractErrorMessage(new TypeError("Failed to fetch"))).toContain("terhubung")
	})

	it.each([new Error("boom"), "string", null, undefined, 42, {}])(
		"falls back to the generic message for %j",
		(value) => {
			expect(extractErrorMessage(value)).toBe(
				extractErrorMessage(problemError(PROBLEM_CODE.internalError)),
			)
		},
	)
})

describe("extractRequestId", () => {
	it("returns the request id", () => {
		expect(extractRequestId(problemError(PROBLEM_CODE.internalError, "abc"))).toBe("abc")
	})

	it("returns null for an empty id and for non problem errors", () => {
		expect(extractRequestId(problemError(PROBLEM_CODE.internalError, ""))).toBeNull()
		expect(extractRequestId(new Error("x"))).toBeNull()
		expect(extractRequestId(undefined)).toBeNull()
	})
})
