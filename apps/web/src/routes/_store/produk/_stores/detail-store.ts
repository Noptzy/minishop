import { createStore } from "@tanstack/react-store"

type TDetailState = { productId: string; quantity: number; reviewKey: string }

export const detailStore = createStore<TDetailState>({
	productId: "",
	quantity: 1,
	reviewKey: crypto.randomUUID(),
})

export function selectDetailQuantity(state: TDetailState, productId: string): number {
	return state.productId === productId ? state.quantity : 1
}

export function setDetailQuantity(productId: string, quantity: number): void {
	detailStore.setState((state) => ({ ...state, productId, quantity }))
}

export function renewReviewKey(): void {
	detailStore.setState((state) => ({ ...state, reviewKey: crypto.randomUUID() }))
}
