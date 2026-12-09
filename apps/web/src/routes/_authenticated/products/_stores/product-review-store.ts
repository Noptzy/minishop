import { createStore } from "@tanstack/react-store"

export const productReviewStore = createStore({ isReviewing: false })

export function startProductReview(): void {
	productReviewStore.setState(() => ({ isReviewing: true }))
}

export function endProductReview(): void {
	productReviewStore.setState(() => ({ isReviewing: false }))
}
