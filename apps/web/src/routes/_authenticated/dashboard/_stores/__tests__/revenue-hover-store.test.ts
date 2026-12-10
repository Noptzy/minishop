import {
	revenueHoverStore,
	setRevenueHover,
} from "@web/routes/_authenticated/dashboard/_stores/revenue-hover-store"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => setRevenueHover(null))

describe("revenueHoverStore", () => {
	it("starts without a hovered day and follows the pointer", () => {
		expect(revenueHoverStore.state.index).toBeNull()

		setRevenueHover(12)
		expect(revenueHoverStore.state.index).toBe(12)

		setRevenueHover(null)
		expect(revenueHoverStore.state.index).toBeNull()
	})

	it("does not notify listeners when the pointer stays on the same day", () => {
		const listener = vi.fn()
		const subscription = revenueHoverStore.subscribe(listener)

		setRevenueHover(3)
		setRevenueHover(3)
		setRevenueHover(3)

		expect(listener).toHaveBeenCalledTimes(1)
		subscription.unsubscribe()
	})
})
