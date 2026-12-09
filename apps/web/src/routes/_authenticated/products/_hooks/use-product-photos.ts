import { useSelector } from "@tanstack/react-store"
import { visibleFieldError } from "@web/components/ui/form"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { runPhotoUpload } from "@web/routes/_authenticated/products/_apis"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import { screenPhotoFiles } from "@web/routes/_authenticated/products/_hooks/screen-photo-files"
import {
	toPendingPhotoView,
	toPhotoViews,
} from "@web/routes/_authenticated/products/_hooks/to-photo-views"
import {
	appendPhotoUrl,
	movePhotoUrl,
	photoUrlsOf,
	removePhotoUrl,
	type TPhotoMove,
} from "@web/routes/_authenticated/products/_schema"
import {
	addPhotoTasks,
	createPhotoTask,
	dismissPhotoTask,
	productPhotoStore,
	restartPhotoTask,
	selectPhoto,
} from "@web/routes/_authenticated/products/_stores"

export function useProductPhotos() {
	const field = useFieldContext<string>()
	const toast = useToast()
	const tasks = useSelector(productPhotoStore, (state) => state.tasks)
	const activeUrl = useSelector(productPhotoStore, (state) => state.activeUrl)
	const currentValue = () => field.store.state.value
	const photos = toPhotoViews(photoUrlsOf(field.state.value), activeUrl)
	const activeIndex = photos.findIndex((photo) => photo.isActive)
	const activePhoto = photos[activeIndex]

	const appendUploaded = (url: string) => {
		const current = currentValue()
		const next = appendPhotoUrl(current, url)
		if (photoUrlsOf(next).length === photoUrlsOf(current).length) {
			toast.show({ title: m.product_photos_duplicate(), tone: TOAST_TONE.info })
			return
		}
		field.handleChange(next)
		selectPhoto(url)
	}

	const addFiles = (files: File[]) => {
		const used = photoUrlsOf(currentValue()).length + productPhotoStore.state.tasks.length
		const screened = screenPhotoFiles(files, PRODUCT_LIMIT.imageMax - used)
		const created = screened.accepted.map(createPhotoTask)

		addPhotoTasks(created)
		for (const task of created) void runPhotoUpload(task, appendUploaded)

		if (screened.rejections.length > 0) {
			toast.show({
				title: m.product_photos_rejected({ count: screened.rejections.length }),
				description: screened.rejections[0],
				tone: TOAST_TONE.error,
			})
		}
		if (screened.overflow > 0) {
			toast.show({
				title: m.product_photos_limit({ max: PRODUCT_LIMIT.imageMax, count: screened.overflow }),
				tone: TOAST_TONE.info,
			})
		}
	}

	return {
		photos,
		pending: tasks.map(toPendingPhotoView),
		isEmpty: photos.length === 0 && tasks.length === 0,
		hasPhotos: photos.length > 0,
		isFull: photos.length + tasks.length >= PRODUCT_LIMIT.imageMax,
		countLabel: m.product_photos_count({ count: photos.length, max: PRODUCT_LIMIT.imageMax }),
		fullMessage: m.product_photos_full({ max: PRODUCT_LIMIT.imageMax }),
		error: visibleFieldError(field.state.meta),
		activePhoto: activePhoto ?? null,
		canStepBack: activeIndex > 0,
		canStepForward: activeIndex >= 0 && activeIndex < photos.length - 1,
		positionLabel: m.product_photo_position({ position: activeIndex + 1, total: photos.length }),
		addFiles,
		selectPhoto,
		stepPreview: (direction: TPhotoMove) => {
			const target = photos[activeIndex + direction]
			if (target !== undefined) selectPhoto(target.url)
		},
		removePhoto: (url: string) => field.handleChange(removePhotoUrl(currentValue(), url)),
		movePhoto: (url: string, direction: TPhotoMove) => {
			field.handleChange(movePhotoUrl(currentValue(), url, direction))
			selectPhoto(url)
		},
		retryPhoto: (id: string) => {
			const restarted = restartPhotoTask(id)
			if (restarted !== null) void runPhotoUpload(restarted, appendUploaded)
		},
		discardPhoto: dismissPhotoTask,
	}
}

export type TProductPhotosView = ReturnType<typeof useProductPhotos>
