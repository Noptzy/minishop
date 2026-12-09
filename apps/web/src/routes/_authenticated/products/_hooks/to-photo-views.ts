import { m } from "@web/libs/paraglide"
import type { TPendingPhotoView, TPhotoView } from "@web/routes/_authenticated/products/_schema"
import { PHOTO_STATUS, type TPhotoTask } from "@web/routes/_authenticated/products/_stores"
import { match } from "ts-pattern"

export function toPhotoViews(urls: string[], activeUrl: string | null): TPhotoView[] {
	const activeIndex = Math.max(0, urls.indexOf(activeUrl ?? ""))
	const lastIndex = urls.length - 1

	return urls.map((url, index) => ({
		url,
		position: index + 1,
		isCover: index === 0,
		isActive: index === activeIndex,
		canMoveBack: index > 0,
		canMoveForward: index < lastIndex,
	}))
}

export function toPendingPhotoView(task: TPhotoTask): TPendingPhotoView {
	return {
		id: task.id,
		name: task.file.name,
		previewUrl: task.previewUrl,
		label: match(task.status)
			.with(PHOTO_STATUS.compressing, () => m.product_photo_compressing())
			.with(PHOTO_STATUS.uploading, () => m.product_photo_uploading({ percent: task.progress }))
			.with(PHOTO_STATUS.failed, () => m.product_photo_failed())
			.exhaustive(),
		progress: task.progress,
		isFailed: task.status === PHOTO_STATUS.failed,
		isUploading: task.status === PHOTO_STATUS.uploading,
		failureMessage: task.failureMessage ?? "",
	}
}
