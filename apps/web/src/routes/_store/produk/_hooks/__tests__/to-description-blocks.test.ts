import {
	descriptionLength,
	isLongDescription,
	LONG_DESCRIPTION_CHARS,
	toDescriptionBlocks,
} from "@web/routes/_store/produk/_hooks/to-description-blocks"
import { describe, expect, it } from "vitest"

describe("toDescriptionBlocks", () => {
	it("splits paragraphs on blank lines", () => {
		const blocks = toDescriptionBlocks("Satu.\n\nDua yang lebih panjang.\n\nTiga.")

		expect(blocks.map((block) => block.kind)).toEqual(["paragraph", "paragraph", "paragraph"])
		expect(blocks[1]).toMatchObject({ text: "Dua yang lebih panjang." })
	})

	it("turns a lone line starting with a hash into a heading", () => {
		const [block] = toDescriptionBlocks("# Ringkasan")

		expect(block).toMatchObject({ kind: "heading", text: "Ringkasan" })
	})

	it("turns a block of dash lines into a bullet list", () => {
		const [block] = toDescriptionBlocks("- Satu\n- Dua\n* Tiga")

		expect(block).toMatchObject({ kind: "bullets", items: ["Satu", "Dua", "Tiga"] })
	})

	it("keeps a block that mixes bullets and prose as plain text", () => {
		const [block] = toDescriptionBlocks("- Satu\nIni bukan poin")

		expect(block?.kind).toBe("paragraph")
	})

	it("keeps a heading that shares its block with other lines as plain text", () => {
		const [block] = toDescriptionBlocks("# Ringkasan\nIsi langsung di bawahnya")

		expect(block?.kind).toBe("paragraph")
	})

	it("turns a block of label and value lines into facts", () => {
		const [block] = toDescriptionBlocks("Bahan: Katun combed 30s\nPotongan: Regular fit")

		expect(block).toMatchObject({
			kind: "facts",
			rows: [
				{ label: "Bahan", value: "Katun combed 30s" },
				{ label: "Potongan", value: "Regular fit" },
			],
		})
	})

	it("keeps a value that itself contains a colon whole", () => {
		const [block] = toDescriptionBlocks("Waktu: Senin 09:00 sampai 17:00")

		expect(block).toMatchObject({ rows: [{ label: "Waktu", value: "Senin 09:00 sampai 17:00" }] })
	})

	it("keeps a block that only partly looks like facts as plain text", () => {
		const [block] = toDescriptionBlocks("Bahan: Katun\nDicuci dengan air dingin saja")

		expect(block?.kind).toBe("paragraph")
	})

	it("keeps ordinary sentences with a colon in a long line as a paragraph", () => {
		const text = "Ingat hal berikut sebelum membeli ini karena banyak orang lupa: ukuran dan warna"
		const [block] = toDescriptionBlocks(text)

		expect(block).toMatchObject({ kind: "paragraph", text })
	})

	it("reads a whole structured description in order", () => {
		const blocks = toDescriptionBlocks(
			"# Ringkasan\n\nIsi.\n\n# Keunggulan\n\n- A\n- B\n\n# Info singkat\n\nBahan: Katun",
		)

		expect(blocks.map((block) => block.kind)).toEqual([
			"heading",
			"paragraph",
			"heading",
			"bullets",
			"heading",
			"facts",
		])
	})

	it("understands Windows line endings", () => {
		const blocks = toDescriptionBlocks("Satu.\r\n\r\nBahan: Katun\r\nUkuran: M")

		expect(blocks.map((block) => block.kind)).toEqual(["paragraph", "facts"])
	})

	it("ignores blank lines made of spaces and leading or trailing blank space", () => {
		const blocks = toDescriptionBlocks("\n\n  Satu.\n   \n  Dua.  \n\n")

		expect(blocks.map((block) => (block.kind === "paragraph" ? block.text : ""))).toEqual([
			"Satu.",
			"Dua.",
		])
	})

	it("returns nothing for an empty or blank description", () => {
		expect(toDescriptionBlocks("")).toEqual([])
		expect(toDescriptionBlocks("   \n\n  ")).toEqual([])
	})

	it("never turns markup into anything but text", () => {
		const [block] = toDescriptionBlocks("<script>alert(1)</script>")

		expect(block).toMatchObject({ kind: "paragraph", text: "<script>alert(1)</script>" })
	})

	it("gives every block its own id", () => {
		const blocks = toDescriptionBlocks("A.\n\n# B\n\n- c\n\nBahan: x")

		expect(new Set(blocks.map((block) => block.id)).size).toBe(4)
	})

	it("copes with a description of thousands of blocks", () => {
		const long = Array.from({ length: 3_000 }, (_, index) => `Baris ${index}`).join("\n\n")

		expect(toDescriptionBlocks(long)).toHaveLength(3_000)
	})
})

describe("descriptionLength and isLongDescription", () => {
	it("counts the words of every kind of block", () => {
		const blocks = toDescriptionBlocks("# AB\n\nCDE\n\n- FG\n- H\n\nIJ: KL")

		expect(descriptionLength(blocks)).toBe(2 + 3 + 3 + 4)
	})

	it("calls a short description short and a long one long", () => {
		expect(isLongDescription(toDescriptionBlocks("Singkat saja."))).toBe(false)
		expect(isLongDescription(toDescriptionBlocks("x".repeat(LONG_DESCRIPTION_CHARS + 1)))).toBe(
			true,
		)
	})

	it("treats exactly the limit as short and an empty description as short", () => {
		expect(isLongDescription(toDescriptionBlocks("x".repeat(LONG_DESCRIPTION_CHARS)))).toBe(false)
		expect(isLongDescription([])).toBe(false)
	})
})
