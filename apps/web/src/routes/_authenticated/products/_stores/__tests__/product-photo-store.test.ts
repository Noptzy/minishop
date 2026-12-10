import {
	addPhotoTasks,
	createPhotoTask,
	dismissPhotoTask,
	PHOTO_STATUS,
	patchPhotoTask,
	productPhotoStore,
	resetProductPhotos,
	restartPhotoTask,
	selectPhoto,
} from "@web/routes/_authenticated/products/_stores/product-photo-store"
import { beforeEach, describe, expect, it, vi } from "vitest"

const file = (name = "a.jpg") => new File(["x"], name, { type: "image/jpeg" })

describe("product photo store", () => {
	beforeEach(() => {
		resetProductPhotos()
		vi.mocked(URL.createObjectURL).mockClear()
		vi.mocked(URL.revokeObjectURL).mockClear()
	})

	it("creates a task that starts compressing with a preview and its own abort controller", () => {
		const task = createPhotoTask(file())

		expect(task).toMatchObject({
			status: PHOTO_STATUS.compressing,
			progress: 0,
			failureMessage: null,
		})
		expect(task.controller.signal.aborted).toBe(false)
		expect(URL.createObjectURL).toHaveBeenCalledOnce()
		expect(createPhotoTask(file()).id).not.toBe(task.id)
	})

	it("adds tasks in order without touching earlier ones", () => {
		const first = createPhotoTask(file("1.jpg"))
		const second = createPhotoTask(file("2.jpg"))

		addPhotoTasks([first])
		addPhotoTasks([second])

		expect(productPhotoStore.state.tasks.map((task) => task.id)).toEqual([first.id, second.id])
	})

	it("patches only the task it is told to", () => {
		const first = createPhotoTask(file("1.jpg"))
		const second = createPhotoTask(file("2.jpg"))
		addPhotoTasks([first, second])

		patchPhotoTask(second.id, { status: PHOTO_STATUS.uploading, progress: 60 })

		const [a, b] = productPhotoStore.state.tasks
		expect(a?.status).toBe(PHOTO_STATUS.compressing)
		expect(b).toMatchObject({ status: PHOTO_STATUS.uploading, progress: 60 })
	})

	it("ignores a patch for a task that no longer exists", () => {
		patchPhotoTask("missing", { progress: 10 })

		expect(productPhotoStore.state.tasks).toEqual([])
	})

	it("restarts a failed task with a fresh controller and a clean state", () => {
		const task = createPhotoTask(file())
		addPhotoTasks([task])
		patchPhotoTask(task.id, { status: PHOTO_STATUS.failed, progress: 80, failureMessage: "Gagal" })
		task.controller.abort()

		const restarted = restartPhotoTask(task.id)

		expect(restarted).toMatchObject({
			status: PHOTO_STATUS.compressing,
			progress: 0,
			failureMessage: null,
		})
		expect(restarted?.controller.signal.aborted).toBe(false)
		expect(restarted?.controller).not.toBe(task.controller)
		expect(productPhotoStore.state.tasks[0]).toBe(restarted)
	})

	it("cannot restart a task that was already dismissed", () => {
		expect(restartPhotoTask("missing")).toBeNull()
	})

	it("dismissing aborts the work, frees the preview and removes only that task", () => {
		const first = createPhotoTask(file("1.jpg"))
		const second = createPhotoTask(file("2.jpg"))
		addPhotoTasks([first, second])

		dismissPhotoTask(first.id)

		expect(first.controller.signal.aborted).toBe(true)
		expect(URL.revokeObjectURL).toHaveBeenCalledWith(first.previewUrl)
		expect(productPhotoStore.state.tasks.map((task) => task.id)).toEqual([second.id])
	})

	it("dismissing an unknown task does nothing", () => {
		dismissPhotoTask("missing")

		expect(URL.revokeObjectURL).not.toHaveBeenCalled()
	})

	it("selects and clears the active photo", () => {
		selectPhoto("https://shop.test/a.webp")
		expect(productPhotoStore.state.activeUrl).toBe("https://shop.test/a.webp")

		selectPhoto(null)
		expect(productPhotoStore.state.activeUrl).toBeNull()
	})

	it("resetting aborts every task, frees every preview and forgets the active photo", () => {
		const tasks = [createPhotoTask(file("1.jpg")), createPhotoTask(file("2.jpg"))]
		addPhotoTasks(tasks)
		selectPhoto("https://shop.test/a.webp")

		resetProductPhotos()

		expect(tasks.every((task) => task.controller.signal.aborted)).toBe(true)
		expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2)
		expect(productPhotoStore.state).toEqual({ tasks: [], activeUrl: null })
	})
})
