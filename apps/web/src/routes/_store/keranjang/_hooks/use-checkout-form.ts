import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { applyServerFieldErrors, useAppForm } from "@web/components/ui/form"
import { clearCart, ensureCheckoutKey } from "@web/libs/cart"
import { m } from "@web/libs/paraglide"
import { storeKeys } from "@web/libs/storefront"
import { usePlaceOrder } from "@web/routes/_store/keranjang/_apis"
import { useCartLines } from "@web/routes/_store/keranjang/_hooks/use-cart-lines"
import {
	checkoutSchema,
	EMPTY_CHECKOUT,
	toCheckoutPayload,
	toItemIssues,
} from "@web/routes/_store/keranjang/_schema"
import { clearCheckoutIssues, setCheckoutIssues } from "@web/routes/_store/keranjang/_stores"
import type { FormEvent } from "react"

export function useCheckoutForm() {
	const cart = useCartLines()
	const router = useRouter()
	const queryClient = useQueryClient()
	const placeOrder = usePlaceOrder()

	const form = useAppForm({
		defaultValues: EMPTY_CHECKOUT,
		validators: { onChange: checkoutSchema, onSubmit: checkoutSchema },
		onSubmit: async ({ value, formApi }) => {
			if (!cart.totals.canCheckout) return
			const productIds = cart.items.map((item) => item.productId)

			try {
				const order = await placeOrder.mutateAsync({
					payload: toCheckoutPayload(value, cart.items),
					idempotencyKey: ensureCheckoutKey(),
				})
				clearCart()
				clearCheckoutIssues()
				await router.navigate({ to: "/pesanan/$orderId", params: { orderId: order.id } })
			} catch (error) {
				applyServerFieldErrors(formApi, error)
				setCheckoutIssues(toItemIssues(error, productIds))
				await queryClient.invalidateQueries({ queryKey: storeKeys.products() })
			}
		},
	})

	return {
		form,
		canCheckout: cart.totals.canCheckout,
		submitLabel: m.store_checkout_submit(),
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
	}
}
