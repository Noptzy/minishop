import { ConfirmDialog, DestructiveDialog } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useProductRemoval } from "@web/routes/_authenticated/products/_hooks"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import type { ReactElement } from "react"

type TProductRemovalDialogProps = {
	product: TProduct
	onClose: () => void
}

export function DeleteProductDialog(props: TProductRemovalDialogProps): ReactElement {
	const view = useProductRemoval(props.product)

	return (
		<DestructiveDialog
			isOpen
			onOpenChange={props.onClose}
			title={view.removeTitle}
			description={view.removeDescription}
			confirmLabel={view.removeConfirm}
			pendingLabel={m.common_deleting()}
			onConfirm={view.confirmRemove}
		/>
	)
}

export function RestoreProductDialog(props: TProductRemovalDialogProps): ReactElement {
	const view = useProductRemoval(props.product)

	return (
		<ConfirmDialog
			isOpen
			onOpenChange={props.onClose}
			title={view.restoreTitle}
			description={view.restoreDescription}
			confirmLabel={m.product_action_restore()}
			pendingLabel={m.common_restoring()}
			onConfirm={view.confirmRestore}
		/>
	)
}
