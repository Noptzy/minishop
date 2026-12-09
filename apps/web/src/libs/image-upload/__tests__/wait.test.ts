import { isAbortError } from "@web/libs/image-upload/abort-error"
import { wait } from "@web/libs/image-upload/wait"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("wait", () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it("resolves after the delay", async () => {
		const done = vi.fn()
		void wait(500, new AbortController().signal).then(done)

		await vi.advanceTimersByTimeAsync(499)
		expect(done).not.toHaveBeenCalled()
		await vi.advanceTimersByTimeAsync(1)
		expect(done).toHaveBeenCalled()
	})

	it("rejects at once when the signal is already aborted", async () => {
		const controller = new AbortController()
		controller.abort()

		await expect(wait(500, controller.signal)).rejects.toSatisfy(isAbortError)
	})

	it("rejects and stops its timer when aborted while waiting", async () => {
		const controller = new AbortController()
		const pending = wait(500, controller.signal)
		const assertion = expect(pending).rejects.toSatisfy(isAbortError)

		controller.abort()
		await assertion

		expect(vi.getTimerCount()).toBe(0)
	})
})
