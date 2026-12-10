import { createStore } from "@tanstack/react-store"

export const productSalesHoverStore = createStore<{ index: number | null }>({ index: null })

export function setProductSalesHover(index: number | null): void {
	if (productSalesHoverStore.state.index === index) return
	productSalesHoverStore.setState(() => ({ index }))
}
