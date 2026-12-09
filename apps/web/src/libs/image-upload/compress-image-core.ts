import {
	COMPRESSION_FAILURE,
	ImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import { encodeBitmap } from "@web/libs/image-upload/encode-bitmap"
import { fitWithin } from "@web/libs/image-upload/fit-within"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"

export type TCompressedImage = { blob: Blob; width: number; height: number }

async function decode(file: File): Promise<ImageBitmap> {
	try {
		return await createImageBitmap(file, { imageOrientation: "from-image" })
	} catch {
		throw new ImageCompressionError(COMPRESSION_FAILURE.unreadable)
	}
}

export async function compressImageCore(file: File): Promise<TCompressedImage> {
	const bitmap = await decode(file)
	try {
		const source = { width: bitmap.width, height: bitmap.height }
		if (Math.min(source.width, source.height) < IMAGE_UPLOAD_LIMIT.minEdge) {
			throw new ImageCompressionError(COMPRESSION_FAILURE.tooSmall)
		}

		const target = fitWithin(source, IMAGE_UPLOAD_LIMIT.maxEdge)
		const encoded = await encodeBitmap(bitmap, target)
		const isResized = target.width !== source.width || target.height !== source.height
		const isOriginalBetter =
			!isResized && encoded.size >= file.size && file.size <= IMAGE_UPLOAD_LIMIT.outputMaxBytes
		const blob = isOriginalBetter ? file : encoded

		if (blob.size > IMAGE_UPLOAD_LIMIT.outputMaxBytes) {
			throw new ImageCompressionError(COMPRESSION_FAILURE.outputTooLarge)
		}
		return { blob, width: target.width, height: target.height }
	} finally {
		bitmap.close()
	}
}
