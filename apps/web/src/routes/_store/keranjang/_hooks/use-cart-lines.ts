import { useQueries } from "@tanstack/react-query"
import { useSelector } from "@tanstack/react-store"
import { cartStore, changeCartQuantity, removeFromCart } from "@web/libs/cart"
import { storeProductQueryOptions } from "@web/libs/storefront"
import {
	type TCartLine,
	toCartLine,
	toCartTotals,
} from "@web/routes/_store/keranjang/_hooks/to-cart-lines"
import { checkoutIssuesStore, clearCheckoutIssues } from "@web/routes/_store/keranjang/_stores"

export function useCartLines() {
	const items = useSelector(cartStore, (state) => state.items)
	const issues = useSelector(checkoutIssuesStore, (state) => state.issues)
	const products = useQueries({
		queries: items.map((item) => ({ ...storeProductQueryOptions(item.productId), retry: false })),
	})

	const lines = items.map((item, index) =>
		toCartLine(
			{ item, product: products[index]?.data, isPending: products[index]?.isPending ?? false },
			issues,
		),
	)

	return {
		lines,
		items,
		totals: toCartTotals(lines),
		isEmpty: items.length === 0,
		changeQuantity: (line: TCartLine, quantity: number) => {
			clearCheckoutIssues()
			changeCartQuantity(line.productId, quantity, line.stock)
		},
		fitToStock: (line: TCartLine) => {
			clearCheckoutIssues()
			changeCartQuantity(line.productId, line.stock, line.stock)
		},
		remove: (line: TCartLine) => {
			clearCheckoutIssues()
			removeFromCart(line.productId)
		},
	}
}
