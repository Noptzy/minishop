import { filterPillClass } from "@web/routes/_store/produk/_components/filter-pill-class"
import { describe, expect, it } from "vitest"

describe("filterPillClass", () => {
	it("highlights the pill only when its filter is active", () => {
		expect(filterPillClass(true)).toContain("ring-accent-600")
		expect(filterPillClass(false)).not.toContain("ring-accent-600")
	})

	it("always keeps the pill shape and press feel", () => {
		for (const isActive of [true, false]) {
			expect(filterPillClass(isActive)).toContain("rounded-full")
			expect(filterPillClass(isActive)).toContain("store-press")
		}
	})
})
