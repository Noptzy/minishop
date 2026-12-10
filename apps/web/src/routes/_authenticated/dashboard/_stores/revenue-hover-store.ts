import { createStore } from "@tanstack/react-store"

export const revenueHoverStore = createStore<{ index: number | null }>({ index: null })

export function setRevenueHover(index: number | null): void {
	if (revenueHoverStore.state.index === index) return
	revenueHoverStore.setState(() => ({ index }))
}
