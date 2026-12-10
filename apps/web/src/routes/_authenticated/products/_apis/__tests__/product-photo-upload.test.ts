import { ApiProblemError } from "@web/libs/api"
import { compressImage, uploadImageWithRetry } from "@web/libs/image-upload"
import { m } from "@web/libs/paraglide"
import { runPhotoUpload } from "@web/routes/_authenticated/products/_apis/product-photo-upload"
import {
	addPhotoTasks,
	createPhotoTask,
	dismissPhotoTask,
	PHOTO_STATUS,
	productPhotoStore,
	resetProductPhotos,
} from "@web/routes/_authenticated/products/_stores"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@web/libs/image-upload", async (importOriginal) => ({
	...(await importOriginal<typeof import("@web/libs/image-upload")>()),
	compressImage: vi.fn(),
	uploadImageWithRetry: vi.fn(),
}))

const compressed = { blob: new Blob(["small"]), width: 100, height: 100 }
const uploaded = { url: "https://shop.test/a.webp", width: 100, height: 100, bytes: 5 }

function newTask(name = "a.jpg") {
	const task = createPhotoTask(new File(["x"], name, { type: "image/jpeg" }))
	addPhotoTasks([task])
	return task
}

function deferred<T>() {
	let resolve: (value: T) => void = () => undefined
	let reject: (reason: unknown) => void = () => undefined
	const promise = new Promise<T>((res, rej) => {
		resolve = res
		reject = rej
	})
	return { promise, resolve, reject }
}

describe("runPhotoUpload", () => {
	beforeEach(() => {
		resetProductPhotos()
		vi.mocked(compressImage).mockReset().mockResolvedValue(compressed)
		vi.mocked(uploadImageWithRetry).mockReset().mockResolvedValue(uploaded)
	})

	it("compresses, uploads, removes the task and reports the url", async () => {
		const task = newTask()
		const onUploaded = vi.fn()

		await runPhotoUpload(task, onUploaded)

		expect(onUploaded).toHaveBeenCalledWith(uploaded.url)
		expect(compressImage).toHaveBeenCalledWith(task.file, task.controller.signal)
		expect(vi.mocked(uploadImageWithRetry).mock.calls[0]?.[0]).toBe(compressed.blob)
		expect(productPhotoStore.state.tasks).toEqual([])
	})

	it("shows the upload percentage while bytes are on their way", async () => {
		const task = newTask()
		const gate = deferred<typeof uploaded>()
		vi.mocked(uploadImageWithRetry).mockImplementation((_blob, options) => {
			options.onProgress(0.456)
			return gate.promise
		})

		const running = runPhotoUpload(task, vi.fn())
		await vi.waitFor(() => expect(productPhotoStore.state.tasks[0]?.progress).toBe(46))

		expect(productPhotoStore.state.tasks[0]?.status).toBe(PHOTO_STATUS.uploading)
		gate.resolve(uploaded)
		await running
	})

	it("keeps the task as failed with a friendly message when compression fails", async () => {
		const task = newTask()
		vi.mocked(compressImage).mockRejectedValue(new Error("decode"))
		const onUploaded = vi.fn()

		await runPhotoUpload(task, onUploaded)

		expect(onUploaded).not.toHaveBeenCalled()
		expect(uploadImageWithRetry).not.toHaveBeenCalled()
		expect(productPhotoStore.state.tasks[0]).toMatchObject({
			status: PHOTO_STATUS.failed,
			failureMessage: m.error_generic(),
		})
	})

	it("keeps the task as failed and explains a server refusal", async () => {
		const task = newTask()
		vi.mocked(uploadImageWithRetry).mockRejectedValue(
			new ApiProblemError(
				{
					status: 422,
					title: "x",
					code: "VALIDATION_FAILED",
					requestId: "r",
					errors: [{ location: "body.image", code: "MIMETYPES" }],
				} as never,
				"fallback",
			),
		)

		await runPhotoUpload(task, vi.fn())

		expect(productPhotoStore.state.tasks[0]).toMatchObject({
			status: PHOTO_STATUS.failed,
			failureMessage: m.photo_error_server_type(),
		})
	})

	it("says the network is down when the connection drops", async () => {
		const task = newTask()
		vi.mocked(uploadImageWithRetry).mockRejectedValue(new TypeError("network"))

		await runPhotoUpload(task, vi.fn())

		expect(productPhotoStore.state.tasks[0]?.failureMessage).toBe(m.error_network())
	})

	it("stays quiet when the user cancels in the middle of an upload", async () => {
		const task = newTask()
		const gate = deferred<typeof uploaded>()
		vi.mocked(uploadImageWithRetry).mockReturnValue(gate.promise)
		const onUploaded = vi.fn()

		const running = runPhotoUpload(task, onUploaded)
		await vi.waitFor(() => expect(uploadImageWithRetry).toHaveBeenCalled())
		dismissPhotoTask(task.id)
		gate.reject(new DOMException("aborted", "AbortError"))
		await running

		expect(onUploaded).not.toHaveBeenCalled()
		expect(productPhotoStore.state.tasks).toEqual([])
	})

	it("does not even start a task that was cancelled while it waited its turn", async () => {
		const task = newTask()
		task.controller.abort()

		await runPhotoUpload(task, vi.fn())

		expect(compressImage).not.toHaveBeenCalled()
	})

	it("works on at most two photos at the same time", async () => {
		const gates = [
			deferred<typeof compressed>(),
			deferred<typeof compressed>(),
			deferred<typeof compressed>(),
		]
		let next = 0
		vi.mocked(compressImage).mockImplementation(() => gates[next++]?.promise ?? Promise.reject())
		const tasks = [newTask("1.jpg"), newTask("2.jpg"), newTask("3.jpg")]

		const running = tasks.map((task) => runPhotoUpload(task, vi.fn()))
		await vi.waitFor(() => expect(compressImage).toHaveBeenCalledTimes(2))
		await Promise.resolve()

		expect(compressImage).toHaveBeenCalledTimes(2)
		gates[0]?.resolve(compressed)
		await vi.waitFor(() => expect(compressImage).toHaveBeenCalledTimes(3))
		gates[1]?.resolve(compressed)
		gates[2]?.resolve(compressed)
		await Promise.all(running)
	})
})
