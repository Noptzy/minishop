import { createStore } from "@tanstack/react-store"

export const PHOTO_STATUS = {
	compressing: "compressing",
	uploading: "uploading",
	failed: "failed",
} as const

type TPhotoStatus = (typeof PHOTO_STATUS)[keyof typeof PHOTO_STATUS]

export type TPhotoTask = {
	id: string
	file: File
	previewUrl: string
	controller: AbortController
	status: TPhotoStatus
	progress: number
	failureMessage: string | null
}

type TPhotoTaskPatch = Partial<Pick<TPhotoTask, "status" | "progress" | "failureMessage">>

type TPhotoState = { tasks: TPhotoTask[]; activeUrl: string | null }

const INITIAL_STATE: TPhotoState = { tasks: [], activeUrl: null }

export const productPhotoStore = createStore<TPhotoState>(INITIAL_STATE)

export function createPhotoTask(file: File): TPhotoTask {
	return {
		id: crypto.randomUUID(),
		file,
		previewUrl: URL.createObjectURL(file),
		controller: new AbortController(),
		status: PHOTO_STATUS.compressing,
		progress: 0,
		failureMessage: null,
	}
}

export function addPhotoTasks(tasks: TPhotoTask[]): void {
	productPhotoStore.setState((state) => ({ ...state, tasks: [...state.tasks, ...tasks] }))
}

export function patchPhotoTask(id: string, patch: TPhotoTaskPatch): void {
	productPhotoStore.setState((state) => ({
		...state,
		tasks: state.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
	}))
}

export function restartPhotoTask(id: string): TPhotoTask | null {
	const current = productPhotoStore.state.tasks.find((task) => task.id === id)
	if (current === undefined) return null

	const restarted: TPhotoTask = {
		...current,
		controller: new AbortController(),
		status: PHOTO_STATUS.compressing,
		progress: 0,
		failureMessage: null,
	}
	productPhotoStore.setState((state) => ({
		...state,
		tasks: state.tasks.map((task) => (task.id === id ? restarted : task)),
	}))
	return restarted
}

export function dismissPhotoTask(id: string): void {
	const task = productPhotoStore.state.tasks.find((candidate) => candidate.id === id)
	if (task === undefined) return

	task.controller.abort()
	URL.revokeObjectURL(task.previewUrl)
	productPhotoStore.setState((state) => ({
		...state,
		tasks: state.tasks.filter((candidate) => candidate.id !== id),
	}))
}

export function selectPhoto(url: string | null): void {
	productPhotoStore.setState((state) => ({ ...state, activeUrl: url }))
}

export function resetProductPhotos(): void {
	for (const task of productPhotoStore.state.tasks) {
		task.controller.abort()
		URL.revokeObjectURL(task.previewUrl)
	}
	productPhotoStore.setState(() => INITIAL_STATE)
}
