import { compressImageCore } from "@web/libs/image-upload/compress-image-core"
import {
	COMPRESSION_FAILURE,
	ImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type TCanvasPlan = { encodedBytes: number; hasContext: boolean }

const drawn: Array<{ width: number; height: number }> = []
let plan: TCanvasPlan = { encodedBytes: 1000, hasContext: true }

class FakeOffscreenCanvas {
	constructor(
		private readonly width: number,
		private readonly height: number,
	) {}

	getContext() {
		if (!plan.hasContext) return null
		return { drawImage: () => drawn.push({ width: this.width, height: this.height }) }
	}

	convertToBlob() {
		return Promise.resolve(new Blob([new Uint8Array(plan.encodedBytes)], { type: "image/webp" }))
	}
}

function bitmapOf(width: number, height: number) {
	return { width, height, close: vi.fn() }
}

function fileOfSize(size: number): File {
	const file = new File(["x"], "photo.jpg", { type: "image/jpeg" })
	Object.defineProperty(file, "size", { value: size })
	return file
}

describe("compressImageCore", () => {
	beforeEach(() => {
		drawn.length = 0
		plan = { encodedBytes: 1000, hasContext: true }
		vi.stubGlobal("OffscreenCanvas", FakeOffscreenCanvas)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it("shrinks a large picture to the longest edge limit and returns the encoded copy", async () => {
		const bitmap = bitmapOf(3200, 2400)
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap))

		const result = await compressImageCore(fileOfSize(4_000_000))

		expect(drawn).toEqual([{ width: 1600, height: 1200 }])
		expect(result.width).toBe(1600)
		expect(result.height).toBe(1200)
		expect(result.blob.size).toBe(1000)
		expect(result.blob.type).toBe("image/webp")
		expect(bitmap.close).toHaveBeenCalled()
	})

	it("asks the browser to honour the photo orientation", async () => {
		const decode = vi.fn().mockResolvedValue(bitmapOf(800, 600))
		vi.stubGlobal("createImageBitmap", decode)
		const file = fileOfSize(900_000)

		await compressImageCore(file)

		expect(decode).toHaveBeenCalledWith(file, { imageOrientation: "from-image" })
	})

	it("keeps the original when it was not resized and re-encoding made it bigger", async () => {
		plan.encodedBytes = 5000
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmapOf(800, 600)))
		const file = fileOfSize(2000)

		const result = await compressImageCore(file)

		expect(result.blob).toBe(file)
	})

	it("uses the encoded copy when it is smaller than an unresized original", async () => {
		plan.encodedBytes = 500
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmapOf(800, 600)))

		const result = await compressImageCore(fileOfSize(2000))

		expect(result.blob.size).toBe(500)
	})

	it("accepts a picture whose short edge is exactly the minimum", async () => {
		vi.stubGlobal(
			"createImageBitmap",
			vi.fn().mockResolvedValue(bitmapOf(IMAGE_UPLOAD_LIMIT.minEdge, 900)),
		)

		await expect(compressImageCore(fileOfSize(9000))).resolves.toMatchObject({ width: 200 })
	})

	it("rejects a picture whose short edge is one pixel under the minimum and frees the bitmap", async () => {
		const bitmap = bitmapOf(900, IMAGE_UPLOAD_LIMIT.minEdge - 1)
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap))

		await expect(compressImageCore(fileOfSize(9000))).rejects.toMatchObject({
			failure: COMPRESSION_FAILURE.tooSmall,
		})
		expect(bitmap.close).toHaveBeenCalled()
		expect(drawn).toEqual([])
	})

	it("reports a picture the browser cannot decode as unreadable", async () => {
		vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("decode failed")))

		const failure = await compressImageCore(fileOfSize(9000)).catch((error: unknown) => error)

		expect(failure).toBeInstanceOf(ImageCompressionError)
		expect(failure).toMatchObject({ failure: COMPRESSION_FAILURE.unreadable })
	})

	it("reports a missing canvas context as an encode failure and frees the bitmap", async () => {
		plan.hasContext = false
		const bitmap = bitmapOf(800, 600)
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap))

		await expect(compressImageCore(fileOfSize(9000))).rejects.toMatchObject({
			failure: COMPRESSION_FAILURE.encodeFailed,
		})
		expect(bitmap.close).toHaveBeenCalled()
	})

	it("rejects a result that is still over the output limit", async () => {
		plan.encodedBytes = IMAGE_UPLOAD_LIMIT.outputMaxBytes + 1
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmapOf(3200, 2400)))

		await expect(compressImageCore(fileOfSize(30_000_000))).rejects.toMatchObject({
			failure: COMPRESSION_FAILURE.outputTooLarge,
		})
	})

	it("accepts a result of exactly the output limit", async () => {
		plan.encodedBytes = IMAGE_UPLOAD_LIMIT.outputMaxBytes
		vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmapOf(3200, 2400)))

		const result = await compressImageCore(fileOfSize(30_000_000))

		expect(result.blob.size).toBe(IMAGE_UPLOAD_LIMIT.outputMaxBytes)
	})
})
