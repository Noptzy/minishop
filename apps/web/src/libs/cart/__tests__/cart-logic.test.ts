import {
	addItem,
	CART_LIMITS,
	countUnits,
	parseStoredCart,
	removeItem,
	setQuantity,
	type TCartItem,
} from "@web/libs/cart/cart-logic"
import { describe, expect, it } from "vitest"

const kopi: TCartItem = { productId: "kopi", quantity: 2 }

describe("addItem", () => {
	it("adds a new product", () => {
		expect(addItem([], "kopi", 1, 10)).toEqual([{ productId: "kopi", quantity: 1 }])
	})

	it("merges the same product instead of making a second line", () => {
		expect(addItem([kopi], "kopi", 3, 10)).toEqual([{ productId: "kopi", quantity: 5 }])
	})

	it("never goes above the stock", () => {
		expect(addItem([kopi], "kopi", 50, 4)).toEqual([{ productId: "kopi", quantity: 4 }])
		expect(addItem([], "kopi", 9, 3)).toEqual([{ productId: "kopi", quantity: 3 }])
	})

	it("never goes above the per product limit even with huge stock", () => {
		expect(addItem([], "kopi", 500, 1_000_000)[0]?.quantity).toBe(CART_LIMITS.maxQuantity)
	})

	it("ignores a product that is out of stock", () => {
		expect(addItem([], "kopi", 1, 0)).toEqual([])
		expect(addItem([kopi], "kopi", 1, -3)).toEqual([kopi])
	})

	it.each([0, -4, Number.NaN, Number.POSITIVE_INFINITY, 1.9])(
		"keeps quantity %f valid",
		(quantity) => {
			const [line] = addItem([], "kopi", quantity, 10)

			expect(line?.quantity).toBeGreaterThanOrEqual(1)
			expect(Number.isInteger(line?.quantity)).toBe(true)
		},
	)

	it("stops accepting new products at the line limit but still updates existing ones", () => {
		const full = Array.from({ length: CART_LIMITS.maxLines }, (_, index) => ({
			productId: `p${index}`,
			quantity: 1,
		}))

		expect(addItem(full, "baru", 1, 10)).toHaveLength(CART_LIMITS.maxLines)
		expect(addItem(full, "p0", 1, 10)[0]?.quantity).toBe(2)
	})

	it("does not mutate the original list", () => {
		const original = [kopi]
		addItem(original, "kopi", 1, 10)

		expect(original).toEqual([{ productId: "kopi", quantity: 2 }])
	})
})

describe("setQuantity", () => {
	it("sets an exact quantity within the stock", () => {
		expect(setQuantity([kopi], "kopi", 7, 10)).toEqual([{ productId: "kopi", quantity: 7 }])
	})

	it("clamps to stock and to at least one", () => {
		expect(setQuantity([kopi], "kopi", 70, 5)[0]?.quantity).toBe(5)
		expect(setQuantity([kopi], "kopi", 0, 5)[0]?.quantity).toBe(1)
		expect(setQuantity([kopi], "kopi", -3, 5)[0]?.quantity).toBe(1)
	})

	it("leaves other lines and unknown products alone", () => {
		const items = [kopi, { productId: "teh", quantity: 1 }]

		expect(setQuantity(items, "teh", 3, 9)[0]).toEqual(kopi)
		expect(setQuantity(items, "hilang", 3, 9)).toEqual(items)
	})
})

describe("removeItem and countUnits", () => {
	it("removes one product", () => {
		expect(removeItem([kopi, { productId: "teh", quantity: 1 }], "kopi")).toEqual([
			{ productId: "teh", quantity: 1 },
		])
	})

	it("counts every unit, not the lines", () => {
		expect(countUnits([kopi, { productId: "teh", quantity: 4 }])).toBe(6)
		expect(countUnits([])).toBe(0)
	})
})

describe("parseStoredCart", () => {
	it("reads a valid cart", () => {
		expect(parseStoredCart(JSON.stringify([kopi]))).toEqual([kopi])
	})

	it.each([null, "", "not json", "{}", "123", "null", '"text"'])(
		"returns an empty cart for %j",
		(raw) => {
			expect(parseStoredCart(raw)).toEqual([])
		},
	)

	it("drops broken entries, duplicates and impossible quantities", () => {
		const raw = JSON.stringify([
			kopi,
			{ productId: "kopi", quantity: 9 },
			{ productId: "", quantity: 1 },
			{ productId: "x" },
			{ quantity: 1 },
			null,
			"junk",
			{ productId: "besar", quantity: 100000 },
			{ productId: "pecahan", quantity: 2.7 },
			{ productId: "negatif", quantity: -5 },
		])

		expect(parseStoredCart(raw)).toEqual([
			kopi,
			{ productId: "besar", quantity: CART_LIMITS.maxQuantity },
			{ productId: "pecahan", quantity: 2 },
			{ productId: "negatif", quantity: 1 },
		])
	})

	it("cuts an oversized stored cart down to the line limit", () => {
		const raw = JSON.stringify(
			Array.from({ length: 200 }, (_, index) => ({ productId: `p${index}`, quantity: 1 })),
		)

		expect(parseStoredCart(raw)).toHaveLength(CART_LIMITS.maxLines)
	})
})
