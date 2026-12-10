import { parseOrderNumber, toOrderNumber } from "@web/libs/storefront/order-number"
import { describe, expect, it } from "vitest"

const ID = "01m9f6qfxbs4kvdt1hze9aaf13"
const NUMBER = "01M9F6QFXBS4KVDT1HZE9AAF13"

describe("toOrderNumber", () => {
	it("shows the whole id in capitals so it can be copied and pasted back", () => {
		expect(toOrderNumber(ID)).toBe(NUMBER)
	})
})

describe("parseOrderNumber", () => {
	it.each([
		["the number as shown", NUMBER],
		["lower case", ID],
		["with spaces around it", `  ${NUMBER}  `],
		["split in groups with spaces", "01M9F6 QFXBS4 KVDT1H ZE9AAF13"],
		["split in groups with dashes", "01M9F-6QFXB-S4KVD-T1HZE-9AAF13"],
		["with a line break from copying", `${NUMBER}\n`],
		["pasted as a full link", `https://minishop.test/pesanan/${ID}`],
		["pasted as a link with a trailing slash", `http://localhost:3000/pesanan/${ID}/`],
		["pasted as a link with a query and a hash", `https://x.test/pesanan/${ID}?a=1#b`],
		["pasted as a path", `/pesanan/${ID}`],
	])("accepts %s", (_name, input) => {
		expect(parseOrderNumber(input)).toBe(ID)
	})

	it.each([
		["nothing", ""],
		["only spaces", "   "],
		["the short code", "ZE9AAF13"],
		["too short", "01M9F6QFXBS4KVDT1HZE9AAF1"],
		["too long", `${NUMBER}A`],
		["a symbol inside", "01M9F6QFXBS4KVDT1HZE9AAF1!"],
		["an accent", "01M9F6QFXBS4KVDT1HZE9AAF1É"],
		["a different page", "https://minishop.test/produk"],
		["a link without an id", "https://minishop.test/pesanan/"],
		["emoji", "😀😀😀😀😀😀😀😀😀😀😀😀😀"],
		["script text", "<script>alert(1)</script>"],
		["a path trick", "../../../etc/passwd"],
	])("refuses %s", (_name, input) => {
		expect(parseOrderNumber(input)).toBeNull()
	})

	it("is not slowed down by a very long input", () => {
		const started = performance.now()

		expect(parseOrderNumber("a".repeat(200_000))).toBeNull()
		expect(performance.now() - started).toBeLessThan(500)
	})
})
