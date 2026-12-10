import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap, unwrapEmpty } from "@web/libs/api"
import { extractErrorMessage } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
import { refreshProductData } from "@web/routes/_authenticated/products/_apis/product-refresh"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"

async function restoreProductRequest(productId: string): Promise<TProduct> {
	return unwrap<TProduct>(
		await api.POST("/v1/admin/products/{product}/restore", {
			params: { path: { product: productId } },
		}),
		m.product_restore_failed(),
	)
}

export function useRestoreProduct(productId: string) {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: productKeys.restore(productId),
		mutationFn: () => restoreProductRequest(productId),
		onSuccess: (product) => {
			toast.show({
				title: m.product_restored(),
				description: product.name,
				tone: TOAST_TONE.success,
			})
			return refreshProductData(queryClient)
		},
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}

export function useDeleteProduct(productId: string) {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: productKeys.remove(productId),
		mutationFn: async () =>
			unwrapEmpty(
				await api.DELETE("/v1/admin/products/{product}", {
					params: { path: { product: productId } },
				}),
				m.product_delete_failed(),
			),
		onSuccess: () => {
			toast.show({
				title: m.product_deleted(),
				tone: TOAST_TONE.success,
				actions: [
					{
						label: m.common_undo(),
						onClick: () =>
							void restoreProductRequest(productId).then(() => refreshProductData(queryClient)),
					},
				],
			})
			return refreshProductData(queryClient)
		},
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}
