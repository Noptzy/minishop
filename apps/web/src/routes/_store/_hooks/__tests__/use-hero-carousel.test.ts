import { act, renderHook } from "@testing-library/react"
import { HERO_INTERVAL_MS, useHeroCarousel } from "@web/routes/_store/_hooks/use-hero-carousel"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("useHeroCarousel", () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.stubGlobal("matchMedia", () => ({ matches: false }))
	})

	afterEach(() => {
		vi.useRealTimers()
		vi.unstubAllGlobals()
	})

	it("advances by itself every interval", () => {
		const { result } = renderHook(() => useHeroCarousel(3))

		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS))
		expect(result.current.index).toBe(1)

		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 2))
		expect(result.current.index).toBe(0)
	})

	it("stops when paused and resumes when played again", () => {
		const { result } = renderHook(() => useHeroCarousel(3))

		act(() => result.current.toggle())
		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 3))
		expect(result.current.index).toBe(0)
		expect(result.current.isPlaying).toBe(false)

		act(() => result.current.toggle())
		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS))
		expect(result.current.index).toBe(1)
	})

	it("holds still while the pointer is on the hero", () => {
		const { result } = renderHook(() => useHeroCarousel(3))

		act(() => result.current.hold())
		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 2))
		expect(result.current.index).toBe(0)

		act(() => result.current.release())
		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS))
		expect(result.current.index).toBe(1)
	})

	it("jumps to a chosen slide and never past the ends", () => {
		const { result } = renderHook(() => useHeroCarousel(3))

		act(() => result.current.goTo(2))
		expect(result.current.index).toBe(2)

		act(() => result.current.goTo(99))
		expect(result.current.index).toBe(2)
	})

	it("slides forward by itself and backward when a dot to the left is chosen", () => {
		const { result } = renderHook(() => useHeroCarousel(4))

		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 2))
		expect(result.current.direction).toBe(1)

		act(() => result.current.goTo(0))
		expect(result.current.direction).toBe(-1)

		act(() => result.current.goTo(3))
		expect(result.current.direction).toBe(1)
	})

	it("keeps sliding forward when it wraps from the last slide to the first", () => {
		const { result } = renderHook(() => useHeroCarousel(2))

		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 2))

		expect(result.current.index).toBe(0)
		expect(result.current.direction).toBe(1)
	})

	it("does not run a timer for a single slide or none", () => {
		const single = renderHook(() => useHeroCarousel(1))
		const none = renderHook(() => useHeroCarousel(0))

		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 3))

		expect(single.result.current.index).toBe(0)
		expect(none.result.current.index).toBe(0)
	})

	it("starts paused for a visitor who asked for less motion", () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }))

		const { result } = renderHook(() => useHeroCarousel(3))
		act(() => vi.advanceTimersByTime(HERO_INTERVAL_MS * 2))

		expect(result.current.isPlaying).toBe(false)
		expect(result.current.index).toBe(0)
	})

	it("does not crash in a browser without matchMedia", () => {
		vi.stubGlobal("matchMedia", undefined)

		const { result } = renderHook(() => useHeroCarousel(2))

		expect(result.current.isPlaying).toBe(true)
	})

	it("pulls the index back when the slides shrink", () => {
		const { result, rerender } = renderHook(({ count }) => useHeroCarousel(count), {
			initialProps: { count: 3 },
		})
		act(() => result.current.goTo(2))

		rerender({ count: 1 })

		expect(result.current.index).toBe(0)
	})
})
