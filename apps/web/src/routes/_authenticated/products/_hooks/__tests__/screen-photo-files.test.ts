import { screenPhotoFiles } from "@web/routes/_authenticated/products/_hooks/screen-photo-files"
import { describe, expect, it } from "vitest"

function image(name: string, type = "image/jpeg", size = 1024): File {
	const file = new File(["x"], name, { type })
	Object.defineProperty(file, "size", { value: size })
	return file
}

describe("screenPhotoFiles", () => {
	it("accepts valid photos that fit", () => {
		const files = [image("a.jpg"), image("b.png", "image/png")]

		const result = screenPhotoFiles(files, 5)

		expect(result.accepted).toEqual(files)
		expect(result.rejections).toEqual([])
		expect(result.overflow).toBe(0)
	})

	it("explains each refused file and still accepts the rest", () => {
		const good = image("a.jpg")

		const result = screenPhotoFiles(
			[image("anim.gif", "image/gif"), good, image("kosong.png", "image/png", 0)],
			5,
		)

		expect(result.accepted).toEqual([good])
		expect(result.rejections).toHaveLength(2)
		expect(result.rejections[0]).toContain("anim.gif")
		expect(result.rejections[1]).toContain("kosong.png")
	})

	it("keeps the first photos that fit and counts the ones left over", () => {
		const files = [image("1.jpg"), image("2.jpg"), image("3.jpg"), image("4.jpg")]

		const result = screenPhotoFiles(files, 2)

		expect(result.accepted).toEqual(files.slice(0, 2))
		expect(result.overflow).toBe(2)
	})

	it.each([0, -3])("accepts nothing when there is no room (%i)", (capacity) => {
		const result = screenPhotoFiles([image("a.jpg")], capacity)

		expect(result.accepted).toEqual([])
		expect(result.overflow).toBe(1)
	})

	it("does not count refused files as overflow", () => {
		const result = screenPhotoFiles([image("a.gif", "image/gif"), image("b.jpg")], 1)

		expect(result.accepted).toHaveLength(1)
		expect(result.overflow).toBe(0)
	})

	it("handles an empty selection", () => {
		expect(screenPhotoFiles([], 3)).toEqual({ accepted: [], rejections: [], overflow: 0 })
	})
})
