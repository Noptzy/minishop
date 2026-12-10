import { clearToken, readToken, saveToken } from "@web/libs/api/token-store"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("token store", () => {
	afterEach(() => {
		clearToken()
		vi.restoreAllMocks()
	})

	it("starts empty", () => {
		expect(readToken()).toBeNull()
	})

	it("saves the token in memory and in sessionStorage", () => {
		saveToken("abc")

		expect(readToken()).toBe("abc")
		expect(window.sessionStorage.getItem("minishop:admin-token")).toBe("abc")
	})

	it("clears both the memory copy and the stored copy", () => {
		saveToken("abc")
		clearToken()

		expect(readToken()).toBeNull()
		expect(window.sessionStorage.getItem("minishop:admin-token")).toBeNull()
	})

	it("keeps working in memory when sessionStorage throws", () => {
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw new DOMException("quota", "QuotaExceededError")
		})
		vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
			throw new DOMException("blocked", "SecurityError")
		})

		expect(() => saveToken("abc")).not.toThrow()
		expect(readToken()).toBe("abc")
		expect(() => clearToken()).not.toThrow()
		expect(readToken()).toBeNull()
	})
})
