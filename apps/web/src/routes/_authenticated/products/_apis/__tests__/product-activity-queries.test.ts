import { nextPageOf } from "@web/routes/_authenticated/products/_apis"
import { describe, expect, it } from "vitest"

function page(pageNumber: number, hasNext: boolean) {
	return {
		rows: [],
		meta: { page: pageNumber, pageSize: 10, totalPages: 3, isTotalExact: true, hasNext },
	}
}

describe("nextPageOf", () => {
	it("asks for the following page only while the server says there is more", () => {
		expect(nextPageOf(page(1, true))).toBe(2)
		expect(nextPageOf(page(2, true))).toBe(3)
		expect(nextPageOf(page(3, false))).toBeUndefined()
	})
})
