import {
	createStockAdjustSchema,
	EMPTY_STOCK_ADJUST,
	toAdjustPayload,
} from "@web/routes/_authenticated/products/_schema/stock-adjust-schema"
import { describe, expect, it } from "vitest"

function deltaMessage(stock: number, delta: string): string | undefined {
	const result = createStockAdjustSchema(stock).safeParse({ delta, reason: "" })
	return result.success ? undefined : result.error.issues[0]?.message
}

describe("createStockAdjustSchema delta", () => {
	it.each(["10", "+10", "-3", "  5  ", "100000", "-7"])("accepts %j when stock is 7", (delta) => {
		expect(deltaMessage(7, delta)).toBeUndefined()
	})

	it("asks for a number when the field is empty or only spaces", () => {
		expect(deltaMessage(7, "")).toMatch(/wajib diisi/)
		expect(deltaMessage(7, "   ")).toMatch(/wajib diisi/)
	})

	it.each(["abc", "1.5", "1,5", "-", "+", "--3", "+-3", "10 pcs", "１０", "1e3", "0x10"])(
		"explains the format for %j",
		(delta) => {
			expect(deltaMessage(7, delta)).toMatch(/Tulis angkanya saja/)
		},
	)

	it.each(["0", "+0", "-0", "000"])("refuses %j because nothing would change", (delta) => {
		expect(deltaMessage(7, delta)).toMatch(/tidak boleh 0/)
	})

	it.each(["100001", "-100001", "+999999999"])(
		"refuses %j as too large for one change",
		(delta) => {
			expect(deltaMessage(200_000, delta)).toMatch(/paling banyak 100\.000 barang/)
		},
	)

	it("refuses a decrease below zero and names the stock", () => {
		expect(deltaMessage(7, "-8")).toBe(
			"Stok sekarang cuma 7 pcs, jadi tidak bisa dikurangi sebanyak itu",
		)
		expect(deltaMessage(0, "-1")).toMatch(/Stok sekarang cuma 0 pcs/)
	})

	it("allows taking the stock exactly to zero", () => {
		expect(deltaMessage(7, "-7")).toBeUndefined()
		expect(deltaMessage(0, "+10")).toBeUndefined()
	})

	it("limits the reason to 200 characters", () => {
		const schema = createStockAdjustSchema(7)

		expect(schema.safeParse({ delta: "1", reason: "a".repeat(200) }).success).toBe(true)
		expect(schema.safeParse({ delta: "1", reason: "a".repeat(201) }).success).toBe(false)
	})
})

describe("toAdjustPayload", () => {
	it("turns the typed text into a number, with or without a plus sign", () => {
		expect(toAdjustPayload({ delta: "+10", reason: "" }).delta).toBe(10)
		expect(toAdjustPayload({ delta: "-3", reason: "" }).delta).toBe(-3)
		expect(toAdjustPayload({ delta: "25", reason: "" }).delta).toBe(25)
	})

	it("sends null instead of an empty reason", () => {
		expect(toAdjustPayload({ delta: "1", reason: "" }).reason).toBeNull()
		expect(toAdjustPayload({ delta: "1", reason: "barang datang" }).reason).toBe("barang datang")
	})

	it("starts with an empty form", () => {
		expect(EMPTY_STOCK_ADJUST).toEqual({ delta: "", reason: "" })
	})
})
