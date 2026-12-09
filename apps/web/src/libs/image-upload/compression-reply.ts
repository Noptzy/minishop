import type { TCompressedImage } from "@web/libs/image-upload/compress-image-core"
import type { TCompressionFailure } from "@web/libs/image-upload/compression-error"

export type TCompressionReply =
	| ({ isOk: true } & TCompressedImage)
	| { isOk: false; failure: TCompressionFailure }
