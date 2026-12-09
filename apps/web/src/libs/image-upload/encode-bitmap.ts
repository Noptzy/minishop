import {
	COMPRESSION_FAILURE,
	ImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import type { TImageSize } from "@web/libs/image-upload/fit-within"
import { IMAGE_UPLOAD_LIMIT, OUTPUT_IMAGE_TYPE } from "@web/libs/image-upload/image-upload-limits"

async function encodeOffscreen(bitmap: ImageBitmap, size: TImageSize): Promise<Blob> {
	const canvas = new OffscreenCanvas(size.width, size.height)
	const context = canvas.getContext("2d")
	if (context === null) throw new ImageCompressionError(COMPRESSION_FAILURE.encodeFailed)
	context.drawImage(bitmap, 0, 0, size.width, size.height)
	return canvas.convertToBlob({ type: OUTPUT_IMAGE_TYPE, quality: IMAGE_UPLOAD_LIMIT.quality })
}

function encodeCanvasElement(bitmap: ImageBitmap, size: TImageSize): Promise<Blob> {
	const canvas = document.createElement("canvas")
	canvas.width = size.width
	canvas.height = size.height
	const context = canvas.getContext("2d")
	if (context === null)
		return Promise.reject(new ImageCompressionError(COMPRESSION_FAILURE.encodeFailed))
	context.drawImage(bitmap, 0, 0, size.width, size.height)

	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) =>
				blob === null
					? reject(new ImageCompressionError(COMPRESSION_FAILURE.encodeFailed))
					: resolve(blob),
			OUTPUT_IMAGE_TYPE,
			IMAGE_UPLOAD_LIMIT.quality,
		)
	})
}

export function encodeBitmap(bitmap: ImageBitmap, size: TImageSize): Promise<Blob> {
	return typeof OffscreenCanvas === "undefined"
		? encodeCanvasElement(bitmap, size)
		: encodeOffscreen(bitmap, size)
}
