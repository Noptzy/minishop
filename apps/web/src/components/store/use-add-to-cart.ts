import { useRouter } from "@tanstack/react-router"
import { addToCart, cartStore } from "@web/libs/cart"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"

type TAddable = { id: string; name: string; stock: number }

export function useAddToCart() {
	const toast = useToast()
	const router = useRouter()

	return {
		add: (product: TAddable, quantity = 1) => {
			const before =
				cartStore.state.items.find((item) => item.productId === product.id)?.quantity ?? 0

			if (product.stock < 1) return

			if (before >= product.stock) {
				toast.show({
					title: m.store_cart_at_stock_title(),
					description: m.store_cart_at_stock_description({ stock: product.stock }),
					tone: TOAST_TONE.info,
				})
				return
			}

			addToCart(product.id, quantity, product.stock)
			toast.show({
				title: m.store_added_to_cart(),
				description: product.name,
				tone: TOAST_TONE.success,
				actions: [
					{ label: m.store_view_cart(), onClick: () => void router.navigate({ to: "/keranjang" }) },
				],
			})
		},
	}
}
