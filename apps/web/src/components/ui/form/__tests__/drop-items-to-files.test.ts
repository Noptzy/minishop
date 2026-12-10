import { dropItemsToFiles } from "@web/components/ui/form/drop-items-to-files"
import type { DropItem } from "react-aria-components"
import { describe, expect, it } from "vitest"

function fileItem(file: File): DropItem {
	return {
		kind: "file",
		type: file.type,
		name: file.name,
		getText: () => Promise.reject(new Error("not text")),
		getFile: () => Promise.resolve(file),
	}
}

const textItem: DropItem = {
	kind: "text",
	types: new Set(["text/plain"]),
	getText: () => Promise.resolve("hello"),
}

describe("dropItemsToFiles", () => {
	it("returns every dropped file in order", async () => {
		const a = new File(["a"], "a.jpg", { type: "image/jpeg" })
		const b = new File(["b"], "b.png", { type: "image/png" })

		expect(await dropItemsToFiles([fileItem(a), fileItem(b)])).toEqual([a, b])
	})

	it("skips dragged text and links", async () => {
		const a = new File(["a"], "a.jpg", { type: "image/jpeg" })

		expect(await dropItemsToFiles([textItem, fileItem(a), textItem])).toEqual([a])
	})

	it("returns nothing for an empty drop", async () => {
		expect(await dropItemsToFiles([])).toEqual([])
	})

	it("fails when a file cannot be read instead of hiding it", async () => {
		const broken: DropItem = {
			kind: "file",
			type: "image/jpeg",
			name: "x.jpg",
			getText: () => Promise.reject(new Error("not text")),
			getFile: () => Promise.reject(new Error("unreadable")),
		}

		await expect(dropItemsToFiles([broken])).rejects.toThrow("unreadable")
	})
})
