import { m } from "@web/libs/paraglide"
import { useDeleteProduct, useRestoreProduct } from "@web/routes/_authenticated/products/_apis"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import { closeProductDialog } from "@web/routes/_authenticated/products/_stores"

export function useProductRemoval(product: TProduct) {
	const remove = useDeleteProduct(product.id)
	const restore = useRestoreProduct(product.id)

	return {
		removeTitle: m.product_delete_title({ name: product.name }),
		removeDescription: m.product_delete_description(),
		removeConfirm: m.product_delete_confirm({ name: product.name }),
		restoreTitle: m.product_restore_title({ name: product.name }),
		restoreDescription: m.product_restore_description(),
		confirmRemove: () => remove.mutateAsync().then(closeProductDialog),
		confirmRestore: () => restore.mutateAsync().then(closeProductDialog),
	}
}
