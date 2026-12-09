import { useSuspenseQuery } from "@tanstack/react-query"
import { useSelector } from "@tanstack/react-store"
import { applyServerFieldErrors, useAppForm } from "@web/components/ui/form"
import { m } from "@web/libs/paraglide"
import {
	categoryListQueryOptions,
	useCreateProduct,
	useUpdateProduct,
} from "@web/routes/_authenticated/products/_apis"
import { productFormCopy } from "@web/routes/_authenticated/products/_hooks/product-form-copy"
import {
	diffProductValues,
	EMPTY_PRODUCT,
	productFormSchema,
	productToFormValues,
	toCreatePayload,
	toUpdatePayload,
} from "@web/routes/_authenticated/products/_schema"
import {
	closeProductDialog,
	endProductReview,
	PHOTO_STATUS,
	PRODUCT_DIALOG,
	productPhotoStore,
	productReviewStore,
	startProductReview,
	type TProductFormDialog,
} from "@web/routes/_authenticated/products/_stores"
import type { FormEvent } from "react"

const FALLBACK_VERSION = 1

export function useProductForm(dialog: TProductFormDialog) {
	const categories = useSuspenseQuery(categoryListQueryOptions())
	const isReviewing = useSelector(productReviewStore, (state) => state.isReviewing)
	const isPhotoBusy = useSelector(productPhotoStore, (state) =>
		state.tasks.some((task) => task.status !== PHOTO_STATUS.failed),
	)
	const create = useCreateProduct()
	const update = useUpdateProduct(dialog.kind === PRODUCT_DIALOG.edit ? dialog.product.id : "")
	const initial =
		dialog.kind === PRODUCT_DIALOG.edit ? productToFormValues(dialog.product) : EMPTY_PRODUCT

	const finish = () => {
		endProductReview()
		closeProductDialog()
	}

	const form = useAppForm({
		defaultValues: initial,
		validators: {
			onChange: productFormSchema,
			onSubmit: productFormSchema,
		},
		onSubmit: async ({ value, formApi }) => {
			try {
				if (dialog.kind === PRODUCT_DIALOG.create) {
					await create.mutateAsync({
						payload: toCreatePayload(value),
						idempotencyKey: dialog.idempotencyKey,
					})
					finish()
					return
				}
				if (!productReviewStore.state.isReviewing) {
					startProductReview()
					return
				}
				await update.mutateAsync(toUpdatePayload(value, dialog.product.version ?? FALLBACK_VERSION))
				finish()
			} catch (error) {
				endProductReview()
				applyServerFieldErrors(formApi, error)
			}
		},
	})

	const values = useSelector(form.store, (state) => state.values)
	const changes = diffProductValues(initial, values, categories.data.rows)
	const isEdit = dialog.kind === PRODUCT_DIALOG.edit

	return {
		form,
		isEdit,
		isReviewing: isEdit && isReviewing,
		...productFormCopy(isEdit, isEdit && isReviewing),
		changes,
		isUnchanged: isEdit && changes.length === 0,
		isPhotoBusy,
		categoryOptions: categories.data.rows.map((category) => ({
			id: category.id,
			label: category.name,
		})),
		pendingLabel: m.common_saving(),
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
		backToForm: endProductReview,
	}
}
