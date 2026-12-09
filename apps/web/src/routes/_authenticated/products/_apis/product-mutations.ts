import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, isApiProblemError, unwrap } from "@web/libs/api"
import { extractErrorMessage, PROBLEM_CODE } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"
import { refreshProductData } from "@web/routes/_authenticated/products/_apis/product-refresh"
import type {
	TAdjustStockPayload,
	TCreateProductPayload,
	TProduct,
	TUpdateProductPayload,
} from "@web/routes/_authenticated/products/_schema"

type TCreateInput = { payload: TCreateProductPayload; idempotencyKey: string }

function isConflict(error: unknown): boolean {
	return isApiProblemError(error) && error.problem.code === PROBLEM_CODE.conflict
}

export function useCreateProduct() {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: productKeys.create(),
		mutationFn: async (input: TCreateInput) =>
			unwrap<TProduct>(
				await api.POST("/v1/admin/products", {
					params: { header: { "Idempotency-Key": input.idempotencyKey } },
					body: input.payload,
				}),
				m.product_create_failed(),
			),
		onSuccess: (product) => {
			toast.show({
				title: m.product_created(),
				description: product.name,
				tone: TOAST_TONE.success,
			})
			return refreshProductData(queryClient)
		},
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}

export function useUpdateProduct(productId: string) {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: productKeys.update(productId),
		mutationFn: async (payload: TUpdateProductPayload) =>
			unwrap<TProduct>(
				await api.PUT("/v1/admin/products/{product}", {
					params: { path: { product: productId } },
					body: payload,
				}),
				m.product_update_failed(),
			),
		onSuccess: (product) => {
			toast.show({
				title: m.product_updated(),
				description: product.name,
				tone: TOAST_TONE.success,
			})
			return refreshProductData(queryClient)
		},
		onError: (error) => {
			toast.show({
				title: extractErrorMessage(error),
				tone: TOAST_TONE.error,
				actions: isConflict(error)
					? [{ label: m.common_reload_data(), onClick: () => void refreshProductData(queryClient) }]
					: undefined,
			})
		},
	})
}

export function useAdjustStock(productId: string) {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: productKeys.adjustStock(productId),
		mutationFn: async (payload: TAdjustStockPayload) =>
			unwrap<TProduct>(
				await api.POST("/v1/admin/products/{product}/stock-adjustments", {
					params: { path: { product: productId } },
					body: payload,
				}),
				m.stock_adjust_failed(),
			),
		onSuccess: (product) => {
			toast.show({
				title: m.stock_adjusted(),
				description: m.stock_adjusted_detail({ name: product.name, stock: product.stock }),
				tone: TOAST_TONE.success,
			})
			return refreshProductData(queryClient)
		},
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}
