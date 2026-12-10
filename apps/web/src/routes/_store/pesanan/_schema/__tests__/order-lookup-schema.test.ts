import {
	EMPTY_ORDER_LOOKUP,
	orderLookupSchema,
} from "@web/routes/_store/pesanan/_schema/order-lookup-schema"
import { describe, expect, it } from "vitest"

function messageOf(number: string): string | undefined {
	const result = orderLookupSchema.safeParse({ number })
	return result.success ? undefined : result.error.issues[0]?.message
}

describe("orderLookupSchema", () => {
	it("starts empty", () => {
		expect(EMPTY_ORDER_LOOKUP).toEqual({ number: "" })
	})

	it.each([
		"01M9F6QFXBS4KVDT1HZE9AAF13",
		"01m9f6qfxbs4kvdt1hze9aaf13",
		"  01M9F6QFXBS4KVDT1HZE9AAF13  ",
		"https://minishop.test/pesanan/01m9f6qfxbs4kvdt1hze9aaf13",
	])("accepts %j", (number) => {
		expect(messageOf(number)).toBeUndefined()
	})

	it("asks for the number when the box is empty or only spaces", () => {
		expect(messageOf("")).toBe("Kolom ini wajib diisi")
		expect(messageOf("    ")).toBe("Kolom ini wajib diisi")
	})

	it.each(["ZE9AAF13", "01M9F6QFXBS4KVDT1HZE9AAF1", "bukan nomor pesanan", "<b>x</b>"])(
		"explains that %j is not a full order number",
		(number) => {
			expect(messageOf(number)).toMatch(/26 huruf dan angka/)
		},
	)
})
