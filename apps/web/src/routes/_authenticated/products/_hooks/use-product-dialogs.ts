import { useSelector } from "@tanstack/react-store"
import {
	closeProductDialog,
	endProductReview,
	PRODUCT_DIALOG,
	productDialogStore,
} from "@web/routes/_authenticated/products/_stores"

export function useProductDialogs() {
	const dialog = useSelector(productDialogStore, (state) => state)

	return {
		dialog,
		isFormOpen: dialog.kind === PRODUCT_DIALOG.create || dialog.kind === PRODUCT_DIALOG.edit,
		close: () => {
			endProductReview()
			closeProductDialog()
		},
	}
}
