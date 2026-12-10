import { isAbortError } from "@web/libs/image-upload/abort-error"
import { compressImage } from "@web/libs/image-upload/compress-image"
import * as core from "@web/libs/image-upload/compress-image-core"
import { COMPRESSION_FAILURE } from "@web/libs/image-upload/compression-error"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const compressed = { blob: new Blob(["small"]), width: 100, height: 100 }
const file = new File(["x"], "photo.jpg", { type: "image/jpeg" })

class FakeWorker {
	static last: FakeWorker | null = null
	onmessage: ((event: { data: unknown }) => void) | null = null
	onerror: (() => void) | null = null
	terminate = vi.fn()
	postMessage = vi.fn()

	constructor() {
		FakeWorker.last = this
	}
}

describe("compressImage", () => {
	beforeEach(() => {
		FakeWorker.last = null
		vi.spyOn(core, "compressImageCore").mockResolvedValue(compressed)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
		vi.restoreAllMocks()
	})

	it("rejects at once when the signal is already aborted, without starting any work", async () => {
		vi.stubGlobal("Worker", FakeWorker)
		const controller = new AbortController()
		controller.abort()

		await expect(compressImage(file, controller.signal)).rejects.toSatisfy(isAbortError)
		expect(FakeWorker.last).toBeNull()
		expect(core.compressImageCore).not.toHaveBeenCalled()
	})

	it("compresses on the main thread when workers do not exist", async () => {
		vi.stubGlobal("Worker", undefined)

		await expect(compressImage(file, new AbortController().signal)).resolves.toBe(compressed)
	})

	it("hands the file to a worker and resolves with its answer", async () => {
		vi.stubGlobal("Worker", FakeWorker)

		const pending = compressImage(file, new AbortController().signal)
		const worker = FakeWorker.last
		worker?.onmessage?.({ data: { isOk: true, ...compressed } })

		await expect(pending).resolves.toMatchObject({ width: 100, height: 100 })
		expect(worker?.postMessage).toHaveBeenCalledWith(file)
		expect(worker?.terminate).toHaveBeenCalled()
		expect(core.compressImageCore).not.toHaveBeenCalled()
	})

	it("turns a worker failure into a compression error", async () => {
		vi.stubGlobal("Worker", FakeWorker)

		const pending = compressImage(file, new AbortController().signal)
		FakeWorker.last?.onmessage?.({
			data: { isOk: false, failure: COMPRESSION_FAILURE.tooSmall },
		})

		await expect(pending).rejects.toMatchObject({ failure: COMPRESSION_FAILURE.tooSmall })
		expect(FakeWorker.last?.terminate).toHaveBeenCalled()
	})

	it("stops the worker and rejects when aborted while compressing", async () => {
		vi.stubGlobal("Worker", FakeWorker)
		const controller = new AbortController()

		const pending = compressImage(file, controller.signal)
		controller.abort()

		await expect(pending).rejects.toSatisfy(isAbortError)
		expect(FakeWorker.last?.terminate).toHaveBeenCalled()
	})

	it("falls back to the main thread when the worker itself crashes", async () => {
		vi.stubGlobal("Worker", FakeWorker)

		const pending = compressImage(file, new AbortController().signal)
		FakeWorker.last?.onerror?.()

		await expect(pending).resolves.toBe(compressed)
		expect(FakeWorker.last?.terminate).toHaveBeenCalled()
	})
})
