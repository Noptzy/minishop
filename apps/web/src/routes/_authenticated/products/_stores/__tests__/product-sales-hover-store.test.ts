import {
	productSalesHoverStore,
	setProductSalesHover,
} from "@web/routes/_authenticated/products/_stores"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => setProductSalesHover(null))

describe("productSalesHoverStore", () => {
	it("remembers the hovered day and clears it", () => {
		setProductSalesHover(3)
		expect(productSalesHoverStore.state.index).toBe(3)

		setProductSalesHover(null)
		expect(productSalesHoverStore.state.index).toBeNull()
	})

	it("does not notify listeners when the same day is hovered again", () => {
		setProductSalesHover(2)
		const listener = vi.fn()
		const subscription = productSalesHoverStore.subscribe(listener)

		setProductSalesHover(2)
		setProductSalesHover(2)
		expect(listener).not.toHaveBeenCalled()

		setProductSalesHover(0)
		expect(listener).toHaveBeenCalledTimes(1)
		subscription.unsubscribe()
	})
})
