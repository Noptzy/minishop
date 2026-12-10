import { useSelector } from "@tanstack/react-store"
import {
	advanceHero,
	clampSlide,
	goToHero,
	heroStore,
	holdHero,
	resetHero,
	toggleHeroPaused,
} from "@web/routes/_store/_stores/hero-store"
import { useEffect } from "react"

export const HERO_INTERVAL_MS = 6000

function prefersReducedMotion(): boolean {
	return (
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	)
}

export function useHeroCarousel(count: number) {
	const state = useSelector(heroStore, (current) => current)

	useEffect(() => {
		resetHero(prefersReducedMotion())
	}, [])

	useEffect(() => {
		if (state.isPaused || state.isHeld || count < 2) return
		const timer = window.setInterval(() => advanceHero(count), HERO_INTERVAL_MS)
		return () => window.clearInterval(timer)
	}, [state.isPaused, state.isHeld, count])

	return {
		index: clampSlide(state.index, count),
		direction: state.direction,
		isPlaying: !state.isPaused,
		goTo: (target: number) => goToHero(target, count),
		toggle: toggleHeroPaused,
		hold: () => holdHero(true),
		release: () => holdHero(false),
	}
}
