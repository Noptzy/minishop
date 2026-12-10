import { createStore } from "@tanstack/react-store"

export type TSlideDirection = 1 | -1

type THeroState = {
	index: number
	direction: TSlideDirection
	isPaused: boolean
	isHeld: boolean
}

export const heroStore = createStore<THeroState>({
	index: 0,
	direction: 1,
	isPaused: false,
	isHeld: false,
})

export function nextSlide(current: number, count: number): number {
	return count <= 0 ? 0 : (current + 1) % count
}

export function clampSlide(index: number, count: number): number {
	return count <= 0 ? 0 : Math.min(Math.max(index, 0), count - 1)
}

export function resetHero(isPaused: boolean): void {
	heroStore.setState(() => ({ index: 0, direction: 1, isPaused, isHeld: false }))
}

export function advanceHero(count: number): void {
	heroStore.setState((state) => ({ ...state, index: nextSlide(state.index, count), direction: 1 }))
}

export function goToHero(target: number, count: number): void {
	heroStore.setState((state) => {
		const index = clampSlide(target, count)
		return { ...state, index, direction: index >= state.index ? 1 : -1 }
	})
}

export function toggleHeroPaused(): void {
	heroStore.setState((state) => ({ ...state, isPaused: !state.isPaused }))
}

export function holdHero(isHeld: boolean): void {
	heroStore.setState((state) => ({ ...state, isHeld }))
}
