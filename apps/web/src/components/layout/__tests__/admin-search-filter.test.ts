import { matchesAllWords } from "@web/components/layout/admin-search-filter"
import { describe, expect, it } from "vitest"

const GUIDE =
	"Cara mengubah harga atau stok Cari produknya, lalu ubah harga ubah ganti edit harga stok"

describe("matchesAllWords", () => {
	it("matches everything while nothing is typed", () => {
		expect(matchesAllWords(GUIDE, "")).toBe(true)
		expect(matchesAllWords(GUIDE, "   ")).toBe(true)
	})

	it("matches one word anywhere in the text", () => {
		expect(matchesAllWords(GUIDE, "harga")).toBe(true)
		expect(matchesAllWords(GUIDE, "stok")).toBe(true)
	})

	it("matches several words that are not next to each other", () => {
		expect(matchesAllWords(GUIDE, "ubah harga")).toBe(true)
		expect(matchesAllWords(GUIDE, "harga ubah")).toBe(true)
		expect(matchesAllWords(GUIDE, "cara ubah harga")).toBe(true)
	})

	it("requires every word, so one stray word hides the item", () => {
		expect(matchesAllWords(GUIDE, "ubah harga kaos")).toBe(false)
		expect(matchesAllWords("Cara menambah produk tambah foto harga", "ubah harga")).toBe(false)
	})

	it("ignores upper case, accents and extra spaces", () => {
		expect(matchesAllWords(GUIDE, "  UBAH    HARGA  ")).toBe(true)
		expect(matchesAllWords("Café Éclair", "cafe eclair")).toBe(true)
	})

	it("does not match a word that is not there", () => {
		expect(matchesAllWords(GUIDE, "zzzz")).toBe(false)
	})

	it("treats symbols as plain text instead of a pattern", () => {
		expect(matchesAllWords(GUIDE, ".*")).toBe(false)
		expect(matchesAllWords("harga (rp)", "(rp)")).toBe(true)
		expect(matchesAllWords(GUIDE, "[")).toBe(false)
	})

	it("copes with a very long input", () => {
		expect(matchesAllWords(GUIDE, "a ".repeat(50_000))).toBe(true)
		expect(matchesAllWords(GUIDE, "x".repeat(100_000))).toBe(false)
	})
})
