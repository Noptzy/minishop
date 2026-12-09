import { addItem, removeItem, setQuantity, type TCartItem } from "@web/libs/cart/cart-logic"
import { cartStore, persistCart } from "@web/libs/cart/cart-store"

function commit(items: TCartItem[]): void {
	persistCart(items)
	cartStore.setState(() => ({ items, checkoutKey: null }))
}

export function addToCart(productId: string, quantity: number, stock: number): void {
	commit(addItem(cartStore.state.items, productId, quantity, stock))
}

export function changeCartQuantity(productId: string, quantity: number, stock: number): void {
	commit(setQuantity(cartStore.state.items, productId, quantity, stock))
}

export function removeFromCart(productId: string): void {
	commit(removeItem(cartStore.state.items, productId))
}

export function clearCart(): void {
	commit([])
}

export function ensureCheckoutKey(): string {
	const existing = cartStore.state.checkoutKey
	if (existing !== null) return existing

	const checkoutKey = crypto.randomUUID()
	cartStore.setState((state) => ({ ...state, checkoutKey }))
	return checkoutKey
}
