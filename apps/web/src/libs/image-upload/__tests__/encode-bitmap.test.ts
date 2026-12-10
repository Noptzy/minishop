import { COMPRESSION_FAILURE } from "@web/libs/image-upload/compression-error"
import { encodeBitmap } from "@web/libs/image-upload/encode-bitmap"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const size = { width: 640, height: 480 }
const bitmap = { width: 1280, height: 960 } as ImageBitmap

type TFakeCanvas = {
	width: number
	height: number
	getContext: () => { drawImage: (...args: unknown[]) => void } | null
	toBlob: (callback: (blob: Blob | null) => void, type: string, quality: number) => void
}

function stubCanvasElement(canvas: TFakeCanvas) {
	const original = document.createElement.bind(document)
	vi.spyOn(document, "createElement").mockImplementation((tag: string) =>
		tag === "canvas" ? (canvas as unknown as HTMLCanvasElement) : original(tag),
	)
}

describe("encodeBitmap without OffscreenCanvas", () => {
	beforeEach(() => {
		vi.stubGlobal("OffscreenCanvas", undefined)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
		vi.restoreAllMocks()
	})

	it("draws on a canvas element at the target size and asks for webp", async () => {
		const drawImage = vi.fn()
		const toBlob = vi.fn((callback: (blob: Blob | null) => void) =>
			callback(new Blob(["x"], { type: "image/webp" })),
		)
		const canvas = { width: 0, height: 0, getContext: () => ({ drawImage }), toBlob }
		stubCanvasElement(canvas)

		const blob = await encodeBitmap(bitmap, size)

		expect(blob.type).toBe("image/webp")
		expect(canvas.width).toBe(640)
		expect(canvas.height).toBe(480)
		expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 640, 480)
		expect(toBlob).toHaveBeenCalledWith(expect.any(Function), "image/webp", 0.82)
	})

	it("fails cleanly when the browser gives no drawing context", async () => {
		stubCanvasElement({ width: 0, height: 0, getContext: () => null, toBlob: vi.fn() })

		await expect(encodeBitmap(bitmap, size)).rejects.toMatchObject({
			failure: COMPRESSION_FAILURE.encodeFailed,
		})
	})

	it("fails cleanly when the browser cannot produce a blob", async () => {
		stubCanvasElement({
			width: 0,
			height: 0,
			getContext: () => ({ drawImage: vi.fn() }),
			toBlob: (callback) => callback(null),
		})

		await expect(encodeBitmap(bitmap, size)).rejects.toMatchObject({
			failure: COMPRESSION_FAILURE.encodeFailed,
		})
	})
})
