import {
	compressImage,
	createLimiter,
	IMAGE_UPLOAD_LIMIT,
	imageFailureMessage,
	isAbortError,
	uploadImageWithRetry,
} from "@web/libs/image-upload"
import {
	dismissPhotoTask,
	PHOTO_STATUS,
	patchPhotoTask,
	type TPhotoTask,
} from "@web/routes/_authenticated/products/_stores"

const limiter = createLimiter(IMAGE_UPLOAD_LIMIT.concurrency)
const PERCENT = 100

async function compressAndUpload(task: TPhotoTask): Promise<string> {
	const { signal } = task.controller
	patchPhotoTask(task.id, { status: PHOTO_STATUS.compressing, progress: 0, failureMessage: null })
	const compressed = await compressImage(task.file, signal)
	patchPhotoTask(task.id, { status: PHOTO_STATUS.uploading })
	const uploaded = await uploadImageWithRetry(compressed.blob, {
		signal,
		onProgress: (fraction) => patchPhotoTask(task.id, { progress: Math.round(fraction * PERCENT) }),
	})
	return uploaded.url
}

export function runPhotoUpload(task: TPhotoTask, onUploaded: (url: string) => void): Promise<void> {
	return limiter(async () => {
		if (task.controller.signal.aborted) return

		try {
			const url = await compressAndUpload(task)
			dismissPhotoTask(task.id)
			onUploaded(url)
		} catch (error) {
			if (task.controller.signal.aborted || isAbortError(error)) return
			patchPhotoTask(task.id, {
				status: PHOTO_STATUS.failed,
				failureMessage: imageFailureMessage(error),
			})
		}
	})
}
