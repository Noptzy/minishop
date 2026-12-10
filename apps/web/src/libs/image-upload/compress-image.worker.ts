import { compressImageCore } from "@web/libs/image-upload/compress-image-core"
import {
	COMPRESSION_FAILURE,
	isImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import type { TCompressionReply } from "@web/libs/image-upload/compression-reply"

addEventListener("message", async (event: MessageEvent<File>) => {
	try {
		const compressed = await compressImageCore(event.data)
		postMessage({ isOk: true, ...compressed } satisfies TCompressionReply)
	} catch (error) {
		postMessage({
			isOk: false,
			failure: isImageCompressionError(error) ? error.failure : COMPRESSION_FAILURE.encodeFailed,
		} satisfies TCompressionReply)
	}
})
