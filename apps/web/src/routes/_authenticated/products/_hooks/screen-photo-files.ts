import { rejectionMessage, type TImageRejection, validateImageFile } from "@web/libs/image-upload"

export type TScreenedPhotos = {
	accepted: File[]
	rejections: string[]
	overflow: number
}

export function screenPhotoFiles(files: File[], capacity: number): TScreenedPhotos {
	const valid: File[] = []
	const rejections: string[] = []

	for (const file of files) {
		const rejection: TImageRejection | null = validateImageFile(file)
		if (rejection === null) valid.push(file)
		else rejections.push(rejectionMessage(rejection, file.name))
	}

	const room = Math.max(0, capacity)
	return {
		accepted: valid.slice(0, room),
		rejections,
		overflow: Math.max(0, valid.length - room),
	}
}
