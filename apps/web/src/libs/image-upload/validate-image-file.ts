import {
	ACCEPTED_IMAGE_TYPES,
	IMAGE_UPLOAD_LIMIT,
} from "@web/libs/image-upload/image-upload-limits"

export const IMAGE_REJECTION = {
	unsupportedType: "unsupported-type",
	empty: "empty",
	tooLarge: "too-large",
} as const

export type TImageRejection = (typeof IMAGE_REJECTION)[keyof typeof IMAGE_REJECTION]

export function validateImageFile(file: File): TImageRejection | null {
	if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return IMAGE_REJECTION.unsupportedType
	if (file.size === 0) return IMAGE_REJECTION.empty
	if (file.size > IMAGE_UPLOAD_LIMIT.sourceMaxBytes) return IMAGE_REJECTION.tooLarge
	return null
}
