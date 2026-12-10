import { useSelector } from "@tanstack/react-store"
import { countUnits } from "@web/libs/cart/cart-logic"
import { cartStore } from "@web/libs/cart/cart-store"

export function useCartCount(): number {
	return useSelector(cartStore, (state) => countUnits(state.items))
}
