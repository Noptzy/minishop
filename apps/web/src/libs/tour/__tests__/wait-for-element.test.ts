import { waitForElement } from "@web/libs/tour/wait-for-element"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

beforeEach(() => {
	vi.useFakeTimers()
	document.body.innerHTML = ""
})
afterEach(() => {
	vi.useRealTimers()
})

describe("waitForElement", () => {
	it("resolves true at once when the element is already there", async () => {
		document.body.innerHTML = '<i data-tour="a"></i>'

		await expect(waitForElement('[data-tour="a"]')).resolves.toBe(true)
	})

	it("resolves true when the element shows up later", async () => {
		const pending = waitForElement('[data-tour="late"]', 2000)

		await vi.advanceTimersByTimeAsync(500)
		document.body.innerHTML = '<i data-tour="late"></i>'
		await vi.advanceTimersByTimeAsync(200)

		await expect(pending).resolves.toBe(true)
	})

	it("gives up and resolves false once the timeout has passed", async () => {
		const pending = waitForElement('[data-tour="never"]', 1000)

		await vi.advanceTimersByTimeAsync(1500)

		await expect(pending).resolves.toBe(false)
	})

	it("gives up at once with a zero timeout", async () => {
		await expect(waitForElement('[data-tour="never"]', 0)).resolves.toBe(false)
	})
})
