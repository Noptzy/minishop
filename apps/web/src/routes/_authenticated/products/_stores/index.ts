export {
	closeProductDialog,
	openAdjustStock,
	openCreateProduct,
	openDeleteProduct,
	openEditProduct,
	openRestoreProduct,
	PRODUCT_DIALOG,
	productDialogStore,
	type TProductDialog,
	type TProductFormDialog,
} from "@web/routes/_authenticated/products/_stores/product-dialog-store"
export {
	addPhotoTasks,
	createPhotoTask,
	dismissPhotoTask,
	PHOTO_STATUS,
	patchPhotoTask,
	productPhotoStore,
	resetProductPhotos,
	restartPhotoTask,
	selectPhoto,
	type TPhotoTask,
} from "@web/routes/_authenticated/products/_stores/product-photo-store"
export {
	endProductReview,
	productReviewStore,
	startProductReview,
} from "@web/routes/_authenticated/products/_stores/product-review-store"
export {
	productSalesHoverStore,
	setProductSalesHover,
} from "@web/routes/_authenticated/products/_stores/product-sales-hover-store"
