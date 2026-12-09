import { createLimiter } from "@web/libs/image-upload/create-limiter"
import { describe, expect, it } from "vitest"

function deferred() {
	let release: () => void = () => undefined
	const promise = new Promise<void>((resolve) => {
		release = resolve
	})
	return { promise, release }
}

describe("createLimiter", () => {
	it("never runs more tasks at once than the limit", async () => {
		const limiter = createLimiter(2)
		const gates = Array.from({ length: 5 }, deferred)
		let running = 0
		let peak = 0

		const results = gates.map((gate) =>
			limiter(async () => {
				running += 1
				peak = Math.max(peak, running)
				await gate.promise
				running -= 1
			}),
		)

		await Promise.resolve()
		expect(running).toBe(2)
		for (const gate of gates) {
			gate.release()
			await Promise.resolve()
			await Promise.resolve()
		}
		await Promise.all(results)

		expect(peak).toBe(2)
		expect(running).toBe(0)
	})

	it("starts waiting tasks in the order they arrived", async () => {
		const limiter = createLimiter(1)
		const gate = deferred()
		const order: number[] = []

		const first = limiter(async () => {
			await gate.promise
			order.push(1)
		})
		const second = limiter(async () => {
			order.push(2)
		})
		const third = limiter(async () => {
			order.push(3)
		})
		gate.release()
		await Promise.all([first, second, third])

		expect(order).toEqual([1, 2, 3])
	})

	it("frees the slot when a task fails so the next one still runs", async () => {
		const limiter = createLimiter(1)

		const failing = limiter(async () => {
			throw new Error("boom")
		})
		const following = limiter(async () => "done")

		await expect(failing).rejects.toThrow("boom")
		await expect(following).resolves.toBe("done")
	})

	it("returns what the task returns", async () => {
		await expect(createLimiter(3)(async () => 42)).resolves.toBe(42)
	})
})
