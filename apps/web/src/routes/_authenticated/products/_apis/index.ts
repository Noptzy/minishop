export {
	nextPageOf,
	productHistoryQueryOptions,
	productOrdersQueryOptions,
	productReviewsQueryOptions,
} from "@web/routes/_authenticated/products/_apis/product-activity-queries"
export {
	adminProductQueryOptions,
	productInsightsQueryOptions,
} from "@web/routes/_authenticated/products/_apis/product-detail-queries"
export { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
export {
	useDeleteProduct,
	useRestoreProduct,
} from "@web/routes/_authenticated/products/_apis/product-lifecycle-mutations"
export {
	useAdjustStock,
	useCreateProduct,
	useUpdateProduct,
} from "@web/routes/_authenticated/products/_apis/product-mutations"
export { runPhotoUpload } from "@web/routes/_authenticated/products/_apis/product-photo-upload"
export {
	categoryListQueryOptions,
	productListQueryOptions,
} from "@web/routes/_authenticated/products/_apis/product-queries"
