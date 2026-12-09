export const COMPRESSION_FAILURE = {
	unreadable: "unreadable",
	tooSmall: "too-small",
	encodeFailed: "encode-failed",
	outputTooLarge: "output-too-large",
} as const

export type TCompressionFailure = (typeof COMPRESSION_FAILURE)[keyof typeof COMPRESSION_FAILURE]

export class ImageCompressionError extends Error {
	readonly failure: TCompressionFailure

	constructor(failure: TCompressionFailure) {
		super(failure)
		this.name = "ImageCompressionError"
		this.failure = failure
	}
}

export function isImageCompressionError(error: unknown): error is ImageCompressionError {
	return error instanceof ImageCompressionError
}
