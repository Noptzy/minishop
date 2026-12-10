import { ApiProblemError, clearToken, readToken, saveToken, type TProblem } from "@web/libs/api"
import {
	handleUnauthorized,
	SESSION_EXPIRED_PATH,
} from "@web/libs/tanstack-query/handle-unauthorized"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const assign = vi.fn()

function problemError(code: TProblem["code"]): ApiProblemError {
	return new ApiProblemError({ status: 401, title: "x", code, requestId: "r" }, "x")
}

describe("handleUnauthorized", () => {
	beforeEach(() => {
		assign.mockReset()
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { ...window.location, assign },
		})
	})

	afterEach(() => {
		clearToken()
	})

	it("clears the token and sends the user to login with the expired reason", () => {
		saveToken("abc")

		handleUnauthorized(problemError("UNAUTHORIZED"))

		expect(readToken()).toBeNull()
		expect(assign).toHaveBeenCalledWith(SESSION_EXPIRED_PATH)
		expect(SESSION_EXPIRED_PATH).toBe("/auth/login?reason=expired")
	})

	it("does nothing when there was no session to expire (wrong password on login)", () => {
		handleUnauthorized(problemError("UNAUTHORIZED"))

		expect(assign).not.toHaveBeenCalled()
	})

	it.each(["FORBIDDEN", "NOT_FOUND", "VALIDATION_FAILED", "INTERNAL_ERROR"] as const)(
		"ignores %s",
		(code) => {
			saveToken("abc")

			handleUnauthorized(problemError(code))

			expect(readToken()).toBe("abc")
			expect(assign).not.toHaveBeenCalled()
		},
	)

	it.each([new Error("x"), new TypeError("x"), null, undefined])("ignores %j", (value) => {
		saveToken("abc")

		handleUnauthorized(value)

		expect(assign).not.toHaveBeenCalled()
	})
})
