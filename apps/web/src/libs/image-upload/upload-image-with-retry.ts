import { isApiProblemError } from "@web/libs/api"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import {
	type TUploadedImage,
	type TUploadOptions,
	uploadImage,
} from "@web/libs/image-upload/upload-image"
import { wait } from "@web/libs/image-upload/wait"

const UNAVAILABLE_STATUS = 503

function isRetryable(error: unknown): boolean {
	if (error instanceof TypeError) return true
	return isApiProblemError(error) && error.problem.status === UNAVAILABLE_STATUS
}

export async function uploadImageWithRetry(
	blob: Blob,
	options: TUploadOptions,
): Promise<TUploadedImage> {
	for (let attempt = 0; ; attempt += 1) {
		try {
			return await uploadImage(blob, options)
		} catch (error) {
			const delay = IMAGE_UPLOAD_LIMIT.retryDelaysMs[attempt]
			if (delay === undefined || !isRetryable(error)) throw error
			await wait(delay, options.signal)
		}
	}
}
