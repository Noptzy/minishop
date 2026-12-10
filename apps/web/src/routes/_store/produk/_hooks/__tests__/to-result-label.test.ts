import { toResultLabel } from "@web/routes/_store/produk/_hooks/to-result-label"
import { describe, expect, it } from "vitest"

describe("toResultLabel", () => {
	it("says plainly that nothing matched instead of counting zero", () => {
		expect(toResultLabel(0, 1)).toBe("Tidak ada produk yang cocok")
		expect(toResultLabel(0, 0)).toBe("Tidak ada produk yang cocok")
	})

	it("does not claim a page when everything fits on one", () => {
		expect(toResultLabel(1, 1)).toBe("1 produk")
		expect(toResultLabel(16, 1)).toBe("16 produk")
	})

	it("mentions the page only when there are several", () => {
		expect(toResultLabel(20, 3)).toBe("20 produk di halaman ini")
		expect(toResultLabel(1, 2)).toBe("1 produk di halaman ini")
	})

	it("treats a negative count as nothing", () => {
		expect(toResultLabel(-1, 1)).toBe("Tidak ada produk yang cocok")
	})
})
