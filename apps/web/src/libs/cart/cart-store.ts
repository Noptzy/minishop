import { createStore } from "@tanstack/react-store"
import { parseStoredCart, type TCartItem } from "@web/libs/cart/cart-logic"

const CART_STORAGE_KEY = "minishop:cart"

type TCartState = { items: TCartItem[]; checkoutKey: string | null }

function readStoredItems(): TCartItem[] {
	try {
		return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY))
	} catch {
		return []
	}
}

export function persistCart(items: TCartItem[]): void {
	try {
		window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
	} catch {
		return
	}
}

export const cartStore = createStore<TCartState>({ items: readStoredItems(), checkoutKey: null })
