import { createStore } from "@tanstack/react-store"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import { resetProductPhotos } from "@web/routes/_authenticated/products/_stores/product-photo-store"

export const PRODUCT_DIALOG = {
	none: "none",
	create: "create",
	edit: "edit",
	adjust: "adjust",
	remove: "remove",
	restore: "restore",
} as const

type TProductDialogKind = (typeof PRODUCT_DIALOG)[keyof typeof PRODUCT_DIALOG]

type TProductBoundKind = Exclude<
	TProductDialogKind,
	typeof PRODUCT_DIALOG.none | typeof PRODUCT_DIALOG.create
>

type TProductBoundDialog<TKind extends TProductBoundKind> = { kind: TKind; product: TProduct }

export type TProductFormDialog =
	| { kind: typeof PRODUCT_DIALOG.create; idempotencyKey: string }
	| TProductBoundDialog<typeof PRODUCT_DIALOG.edit>

export type TProductDialog =
	| { kind: typeof PRODUCT_DIALOG.none }
	| TProductFormDialog
	| TProductBoundDialog<typeof PRODUCT_DIALOG.adjust>
	| TProductBoundDialog<typeof PRODUCT_DIALOG.remove>
	| TProductBoundDialog<typeof PRODUCT_DIALOG.restore>

export const productDialogStore = createStore<TProductDialog>({ kind: PRODUCT_DIALOG.none })

export function openCreateProduct(): void {
	resetProductPhotos()
	productDialogStore.setState(() => ({
		kind: PRODUCT_DIALOG.create,
		idempotencyKey: crypto.randomUUID(),
	}))
}

export function openEditProduct(product: TProduct): void {
	resetProductPhotos()
	productDialogStore.setState(() => ({ kind: PRODUCT_DIALOG.edit, product }))
}

export function openAdjustStock(product: TProduct): void {
	productDialogStore.setState(() => ({ kind: PRODUCT_DIALOG.adjust, product }))
}

export function openDeleteProduct(product: TProduct): void {
	productDialogStore.setState(() => ({ kind: PRODUCT_DIALOG.remove, product }))
}

export function openRestoreProduct(product: TProduct): void {
	productDialogStore.setState(() => ({ kind: PRODUCT_DIALOG.restore, product }))
}

export function closeProductDialog(): void {
	resetProductPhotos()
	productDialogStore.setState(() => ({ kind: PRODUCT_DIALOG.none }))
}
