import {
	advanceHero,
	clampSlide,
	goToHero,
	heroStore,
	holdHero,
	nextSlide,
	resetHero,
	toggleHeroPaused,
} from "@web/routes/_store/_stores/hero-store"
import { beforeEach, describe, expect, it } from "vitest"

beforeEach(() => resetHero(false))

describe("nextSlide", () => {
	it("moves on and wraps around to the first slide", () => {
		expect(nextSlide(0, 3)).toBe(1)
		expect(nextSlide(2, 3)).toBe(0)
	})

	it("stays at zero with no slides or one slide", () => {
		expect(nextSlide(0, 0)).toBe(0)
		expect(nextSlide(0, 1)).toBe(0)
		expect(nextSlide(5, -2)).toBe(0)
	})
})

describe("clampSlide", () => {
	it("keeps a valid index and pulls an out-of-range one back inside", () => {
		expect(clampSlide(1, 3)).toBe(1)
		expect(clampSlide(9, 3)).toBe(2)
		expect(clampSlide(-4, 3)).toBe(0)
		expect(clampSlide(3, 0)).toBe(0)
	})
})

describe("hero store", () => {
	it("starts on the first slide, playing and not held", () => {
		expect(heroStore.state).toEqual({ index: 0, direction: 1, isPaused: false, isHeld: false })
	})

	it("resets everything and can start paused", () => {
		advanceHero(3)
		holdHero(true)

		resetHero(true)

		expect(heroStore.state).toEqual({ index: 0, direction: 1, isPaused: true, isHeld: false })
	})

	it("advances forward and wraps to the first slide", () => {
		advanceHero(2)
		expect(heroStore.state.index).toBe(1)

		advanceHero(2)
		expect(heroStore.state.index).toBe(0)
		expect(heroStore.state.direction).toBe(1)
	})

	it("goes back with a negative direction and clamps a wild target", () => {
		goToHero(3, 4)
		goToHero(1, 4)
		expect(heroStore.state.direction).toBe(-1)

		goToHero(99, 4)
		expect(heroStore.state.index).toBe(3)

		goToHero(-5, 4)
		expect(heroStore.state.index).toBe(0)
	})

	it("toggles pause and hold independently", () => {
		toggleHeroPaused()
		holdHero(true)
		expect(heroStore.state).toMatchObject({ isPaused: true, isHeld: true })

		toggleHeroPaused()
		holdHero(false)
		expect(heroStore.state).toMatchObject({ isPaused: false, isHeld: false })
	})

	it("survives advancing with no slides", () => {
		advanceHero(0)
		goToHero(2, 0)

		expect(heroStore.state.index).toBe(0)
	})
})
