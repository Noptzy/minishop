import { setStuck, stuckStore } from "@web/components/store/stuck-store"
import { afterEach, describe, expect, it } from "vitest"

afterEach(() => setStuck(false))

describe("stuck store", () => {
	it("starts free", () => {
		expect(stuckStore.state.isStuck).toBe(false)
	})

	it("remembers whether the rail is stuck", () => {
		setStuck(true)
		expect(stuckStore.state.isStuck).toBe(true)

		setStuck(false)
		expect(stuckStore.state.isStuck).toBe(false)
	})

	it("keeps the same answer when told the same thing twice", () => {
		setStuck(true)
		setStuck(true)

		expect(stuckStore.state.isStuck).toBe(true)
	})
})
