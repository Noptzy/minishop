export type TPhotoView = {
	url: string
	position: number
	isCover: boolean
	isActive: boolean
	canMoveBack: boolean
	canMoveForward: boolean
}

export type TPendingPhotoView = {
	id: string
	name: string
	previewUrl: string
	label: string
	progress: number
	isFailed: boolean
	isUploading: boolean
	failureMessage: string
}
