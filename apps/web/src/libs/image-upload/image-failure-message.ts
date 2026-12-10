import { isApiProblemError } from "@web/libs/api"
import { extractErrorMessage } from "@web/libs/errors/extract-error-message"
import { FIELD_ERROR_CODE } from "@web/libs/errors/problem-codes"
import {
	COMPRESSION_FAILURE,
	isImageCompressionError,
	type TCompressionFailure,
} from "@web/libs/image-upload/compression-error"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import { IMAGE_REJECTION, type TImageRejection } from "@web/libs/image-upload/validate-image-file"
import { m } from "@web/libs/paraglide"
import { match } from "ts-pattern"

const BYTES_PER_MEGABYTE = 1024 * 1024
const IMAGE_LOCATION = "body.image"

export function rejectionMessage(rejection: TImageRejection, fileName: string): string {
	return match(rejection)
		.with(IMAGE_REJECTION.unsupportedType, () => m.photo_error_unsupported({ name: fileName }))
		.with(IMAGE_REJECTION.empty, () => m.photo_error_empty({ name: fileName }))
		.with(IMAGE_REJECTION.tooLarge, () =>
			m.photo_error_too_large({
				name: fileName,
				megabytes: IMAGE_UPLOAD_LIMIT.sourceMaxBytes / BYTES_PER_MEGABYTE,
			}),
		)
		.exhaustive()
}

function compressionMessage(failure: TCompressionFailure): string {
	return match(failure)
		.with(COMPRESSION_FAILURE.unreadable, () => m.photo_error_unreadable())
		.with(COMPRESSION_FAILURE.tooSmall, () =>
			m.photo_error_too_small({ pixels: IMAGE_UPLOAD_LIMIT.minEdge }),
		)
		.with(COMPRESSION_FAILURE.encodeFailed, () => m.photo_error_encode())
		.with(COMPRESSION_FAILURE.outputTooLarge, () => m.photo_error_output_too_large())
		.exhaustive()
}

function serverImageCode(error: unknown): string | null {
	if (!isApiProblemError(error)) return null
	return error.problem.errors?.find((item) => item.location === IMAGE_LOCATION)?.code ?? null
}

export function imageFailureMessage(error: unknown): string {
	if (isImageCompressionError(error)) return compressionMessage(error.failure)

	return match(serverImageCode(error))
		.with(FIELD_ERROR_CODE.mimetypes, () => m.photo_error_server_type())
		.with(FIELD_ERROR_CODE.dimensions, FIELD_ERROR_CODE.max, () => m.photo_error_server_size())
		.otherwise(() => extractErrorMessage(error))
}
