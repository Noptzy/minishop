import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import { IMAGE_REJECTION, validateImageFile } from "@web/libs/image-upload/validate-image-file"
import { describe, expect, it } from "vitest"

function fileOf(type: string, size = 1024): File {
	const file = new File(["x"], "photo", { type })
	Object.defineProperty(file, "size", { value: size })
	return file
}

describe("validateImageFile", () => {
	it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s", (type) => {
		expect(validateImageFile(fileOf(type))).toBeNull()
	})

	it.each(["image/gif", "image/heic", "image/svg+xml", "application/pdf", "text/html", ""])(
		"rejects the type %j",
		(type) => {
			expect(validateImageFile(fileOf(type))).toBe(IMAGE_REJECTION.unsupportedType)
		},
	)

	it("rejects an empty file", () => {
		expect(validateImageFile(fileOf("image/png", 0))).toBe(IMAGE_REJECTION.empty)
	})

	it("accepts a file of exactly the source limit", () => {
		expect(validateImageFile(fileOf("image/jpeg", IMAGE_UPLOAD_LIMIT.sourceMaxBytes))).toBeNull()
	})

	it("rejects a file one byte over the source limit", () => {
		expect(validateImageFile(fileOf("image/jpeg", IMAGE_UPLOAD_LIMIT.sourceMaxBytes + 1))).toBe(
			IMAGE_REJECTION.tooLarge,
		)
	})

	it("judges the type before the size", () => {
		expect(validateImageFile(fileOf("image/gif", 0))).toBe(IMAGE_REJECTION.unsupportedType)
	})
})
