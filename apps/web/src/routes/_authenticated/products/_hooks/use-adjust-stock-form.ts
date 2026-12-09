import { applyServerFieldErrors, useAppForm } from "@web/components/ui/form"
import { m } from "@web/libs/paraglide"
import { useAdjustStock } from "@web/routes/_authenticated/products/_apis"
import {
	EMPTY_STOCK_ADJUST,
	stockAdjustSchema,
	type TProduct,
	toAdjustPayload,
} from "@web/routes/_authenticated/products/_schema"
import { closeProductDialog } from "@web/routes/_authenticated/products/_stores"
import type { FormEvent } from "react"

export function useAdjustStockForm(product: TProduct) {
	const adjust = useAdjustStock(product.id)

	const form = useAppForm({
		defaultValues: EMPTY_STOCK_ADJUST,
		validators: {
			onChange: stockAdjustSchema,
			onSubmit: stockAdjustSchema,
		},
		onSubmit: async ({ value, formApi }) => {
			try {
				await adjust.mutateAsync(toAdjustPayload(value))
				closeProductDialog()
			} catch (error) {
				applyServerFieldErrors(formApi, error)
			}
		},
	})

	return {
		form,
		title: m.stock_adjust_title({ name: product.name }),
		description: m.stock_adjust_current({ stock: product.stock }),
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
	}
}
