import {
	COMPRESSION_FAILURE,
	ImageCompressionError,
	isImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import { describe, expect, it } from "vitest"

describe("ImageCompressionError", () => {
	it("keeps the failure it was created with", () => {
		const error = new ImageCompressionError(COMPRESSION_FAILURE.tooSmall)

		expect(error.failure).toBe(COMPRESSION_FAILURE.tooSmall)
		expect(isImageCompressionError(error)).toBe(true)
	})

	it.each([new Error("too-small"), "too-small", null])("does not mistake %j for one", (value) => {
		expect(isImageCompressionError(value)).toBe(false)
	})
})
