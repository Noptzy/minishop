import { AdjustStockDialog } from "@web/routes/_authenticated/products/_components/adjust-stock-dialog"
import { ProductFormDialog } from "@web/routes/_authenticated/products/_components/product-form-dialog"
import {
	DeleteProductDialog,
	RestoreProductDialog,
} from "@web/routes/_authenticated/products/_components/product-removal-dialogs"
import { useProductDialogs } from "@web/routes/_authenticated/products/_hooks"
import { PRODUCT_DIALOG } from "@web/routes/_authenticated/products/_stores"
import type { ReactElement } from "react"

export function ProductDialogs(): ReactElement {
	const view = useProductDialogs()
	const dialog = view.dialog

	return (
		<>
			{dialog.kind === PRODUCT_DIALOG.create && (
				<ProductFormDialog dialog={dialog} onClose={view.close} />
			)}
			{dialog.kind === PRODUCT_DIALOG.edit && (
				<ProductFormDialog key={dialog.product.id} dialog={dialog} onClose={view.close} />
			)}
			{dialog.kind === PRODUCT_DIALOG.adjust && (
				<AdjustStockDialog key={dialog.product.id} product={dialog.product} onClose={view.close} />
			)}
			{dialog.kind === PRODUCT_DIALOG.remove && (
				<DeleteProductDialog product={dialog.product} onClose={view.close} />
			)}
			{dialog.kind === PRODUCT_DIALOG.restore && (
				<RestoreProductDialog product={dialog.product} onClose={view.close} />
			)}
		</>
	)
}
