import { createAbortError } from "@web/libs/image-upload/abort-error"
import {
	compressImageCore,
	type TCompressedImage,
} from "@web/libs/image-upload/compress-image-core"
import { ImageCompressionError } from "@web/libs/image-upload/compression-error"
import type { TCompressionReply } from "@web/libs/image-upload/compression-reply"

export function compressImage(file: File, signal: AbortSignal): Promise<TCompressedImage> {
	if (signal.aborted) return Promise.reject(createAbortError())
	if (typeof Worker === "undefined") return compressImageCore(file)

	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL("./compress-image.worker.ts", import.meta.url), {
			type: "module",
		})
		const stop = () => {
			signal.removeEventListener("abort", onAbort)
			worker.terminate()
		}
		const onAbort = () => {
			stop()
			reject(createAbortError())
		}

		signal.addEventListener("abort", onAbort, { once: true })
		worker.onmessage = (event: MessageEvent<TCompressionReply>) => {
			stop()
			if (event.data.isOk) resolve(event.data)
			else reject(new ImageCompressionError(event.data.failure))
		}
		worker.onerror = () => {
			stop()
			compressImageCore(file).then(resolve, reject)
		}
		worker.postMessage(file)
	})
}
