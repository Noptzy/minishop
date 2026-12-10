import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@web/libs/api"
import { extractErrorMessage } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import { storeKeys, type TStoreOrder } from "@web/libs/storefront"
import { DOMAIN_ROOT_KEY } from "@web/libs/tanstack-query"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import type { TCheckoutValues } from "@web/routes/_store/keranjang/_schema"

type TPlaceOrderInput = {
	payload: TCheckoutValues & { items: { productId: string; quantity: number }[] }
	idempotencyKey: string
}

export function usePlaceOrder() {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: storeKeys.placeOrder(),
		mutationFn: async (input: TPlaceOrderInput) =>
			unwrap<TStoreOrder>(
				await api.POST("/v1/orders", {
					params: { header: { "Idempotency-Key": input.idempotencyKey } },
					body: input.payload,
				}),
				m.store_checkout_failed(),
			),
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: storeKeys.products() }),
				queryClient.invalidateQueries({ queryKey: DOMAIN_ROOT_KEY.orders }),
				queryClient.invalidateQueries({ queryKey: DOMAIN_ROOT_KEY.dashboard }),
			]),
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}
