import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { ProductFormFields } from "@web/routes/_authenticated/products/_components/product-form-fields"
import { ProductReviewStep } from "@web/routes/_authenticated/products/_components/product-review-step"
import { useProductForm } from "@web/routes/_authenticated/products/_hooks"
import type { TProductFormDialog } from "@web/routes/_authenticated/products/_stores"
import type { ReactElement } from "react"

type TProductFormDialogProps = {
	dialog: TProductFormDialog
	onClose: () => void
}

export function ProductFormDialog(props: TProductFormDialogProps): ReactElement {
	const view = useProductForm(props.dialog)

	return (
		<Modal isOpen onOpenChange={props.onClose} size="lg">
			<form noValidate onSubmit={view.submit} className="flex min-h-0 flex-col">
				<ModalHeader title={view.title} description={view.description} />
				<ModalBody>
					{!view.isReviewing && (
						<ProductFormFields
							form={view.form}
							categoryOptions={view.categoryOptions}
							hasStock={!view.isEdit}
						/>
					)}
					{view.isReviewing && <ProductReviewStep changes={view.changes} />}
				</ModalBody>
				<ModalFooter>
					{!view.isReviewing && (
						<Button type="button" variant="secondary" onClick={props.onClose}>
							{m.common_cancel()}
						</Button>
					)}
					{view.isReviewing && (
						<Button type="button" variant="secondary" onClick={view.backToForm} autoFocus>
							{m.product_review_back()}
						</Button>
					)}
					<view.form.AppForm>
						<view.form.SubmitButton
							label={view.submitLabel}
							pendingLabel={view.pendingLabel}
							isDisabled={view.isUnchanged || view.isPhotoBusy}
						/>
					</view.form.AppForm>
				</ModalFooter>
			</form>
		</Modal>
	)
}
