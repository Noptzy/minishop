import { productFixture } from "@web/routes/_authenticated/products/_hooks/__tests__/product-fixtures"
import {
	FACT_TONE,
	toProductHeader,
} from "@web/routes/_authenticated/products/_hooks/to-product-header"
import { describe, expect, it } from "vitest"

const plain = (text: string) => text.replace(/\s/g, " ")
const factOf = (header: ReturnType<typeof toProductHeader>, id: string) =>
	header.facts.find((fact) => fact.id === id)

describe("toProductHeader", () => {
	it("shows price, stock, sales and rating as four plain facts", () => {
		const header = toProductHeader(productFixture())

		expect(header.facts.map((fact) => fact.id)).toEqual(["price", "stock", "sold", "rating"])
		expect(plain(factOf(header, "price")?.value ?? "")).toBe("Rp 85.000")
		expect(factOf(header, "stock")?.value).toBe("24 pcs")
		expect(factOf(header, "stock")?.tone).toBe(FACT_TONE.neutral)
		expect(factOf(header, "sold")?.value).toBe("1.240 pcs")
		expect(factOf(header, "rating")?.value).toBe("4,6")
		expect(factOf(header, "rating")?.note).toBe("Dari 12 ulasan")
	})

	it("warns when stock is low and turns red when it runs out", () => {
		const low = toProductHeader(productFixture({ stock: 3 }))
		const out = toProductHeader(productFixture({ stock: 0 }))

		expect(factOf(low, "stock")?.tone).toBe(FACT_TONE.warning)
		expect(factOf(low, "stock")?.note).toBe("Stok hampir habis")
		expect(factOf(out, "stock")?.tone).toBe(FACT_TONE.danger)
		expect(factOf(out, "stock")?.note).toBe("Stok habis")
	})

	it("says there are no reviews yet instead of a zero rating", () => {
		const header = toProductHeader(productFixture({ ratingAverage: null, ratingCount: 0 }))

		expect(factOf(header, "rating")?.value).toBe("Belum ada")
		expect(factOf(header, "rating")?.note).toBe("Belum ada ulasan")
	})

	it("uses the first photo as the cover and describes every photo", () => {
		const header = toProductHeader(productFixture())

		expect(header.imageUrl).toBe("https://cdn.example.com/kaos-1.webp")
		expect(header.photos.map((photo) => photo.alt)).toEqual([
			"Foto 1 dari Kaos Katun Premium Polos",
			"Foto 2 dari Kaos Katun Premium Polos",
		])
		expect(new Set(header.photos.map((photo) => photo.id)).size).toBe(2)
	})

	it("survives a product with no photo, no category and the same photo twice", () => {
		const bare = toProductHeader(productFixture({ imageUrls: [], category: undefined }))
		const twice = toProductHeader(
			productFixture({
				imageUrls: ["https://cdn.example.com/a.webp", "https://cdn.example.com/a.webp"],
			}),
		)

		expect(bare.imageUrl).toBeUndefined()
		expect(bare.photos).toEqual([])
		expect(bare.categoryName).toBe("Tanpa kategori")
		expect(new Set(twice.photos.map((photo) => photo.id)).size).toBe(2)
	})

	it("explains a deleted product and keeps an active one quiet", () => {
		const deleted = toProductHeader(productFixture({ deletedAt: "2026-12-09T03:00:00Z" }))
		const active = toProductHeader(productFixture())

		expect(deleted.isDeleted).toBe(true)
		expect(deleted.deletedNote).toMatch(/^Dihapus pada 9 Des 2026/)
		expect(active.isDeleted).toBe(false)
		expect(active.deletedNote).toBe("")
	})

	it("keeps a very long name untouched for the page to wrap", () => {
		const name = "Kaos".repeat(60)
		const header = toProductHeader(productFixture({ name, description: "" }))

		expect(header.name).toBe(name)
		expect(header.datesLabel).toBe("Ditambahkan 1 Nov 2026 · terakhir diubah 9 Des 2026")
	})
})
